import type {
  FactorScoreDetail,
  MatchRecommendation,
  PriorityWeights,
  RecommendationCategory,
  StudentMatchProfile,
  UniversityRecord,
} from "../types";
import {
  haversineDistanceMiles,
  lookupTexasZipCoordinates,
} from "../data/texas-geo";
import { formatCurrency, formatPercent } from "../utils";

export const DEFAULT_PRIORITY_WEIGHTS: PriorityWeights = {
  programFit: 25,
  affordability: 25,
  academicAlignment: 20,
  outcomes: 15,
  location: 10,
  campusEnvironment: 5,
};

export function normalizeWeights(weights: PriorityWeights): PriorityWeights {
  const safe: PriorityWeights = {
    programFit: Math.max(0, Number(weights.programFit) || 0),
    affordability: Math.max(0, Number(weights.affordability) || 0),
    academicAlignment: Math.max(0, Number(weights.academicAlignment) || 0),
    outcomes: Math.max(0, Number(weights.outcomes) || 0),
    location: Math.max(0, Number(weights.location) || 0),
    campusEnvironment: Math.max(0, Number(weights.campusEnvironment) || 0),
  };

  const sum =
    safe.programFit +
    safe.affordability +
    safe.academicAlignment +
    safe.outcomes +
    safe.location +
    safe.campusEnvironment;

  if (sum <= 0) {
    return {
      programFit: 0.25,
      affordability: 0.25,
      academicAlignment: 0.2,
      outcomes: 0.15,
      location: 0.1,
      campusEnvironment: 0.05,
    };
  }

  return {
    programFit: safe.programFit / sum,
    affordability: safe.affordability / sum,
    academicAlignment: safe.academicAlignment / sum,
    outcomes: safe.outcomes / sum,
    location: safe.location / sum,
    campusEnvironment: safe.campusEnvironment / sum,
  };
}

export function selectEstimatedAnnualCost(
  u: UniversityRecord,
  profile: StudentMatchProfile
): { amount: number | null; label: string } {
  const c = u.costs;

  // If student needs aid and gave an income bracket, prefer IPEDS net price by bracket (for TX residents at public or any student at private)
  if (profile.needsFinancialAid) {
    const canUseIncomeNet =
      profile.texasResident || u.ownership !== "PUBLIC";
    if (canUseIncomeNet && profile.familyIncomeBracket !== "unspecified") {
      const bracketMap: Record<string, { val: number | null; label: string }> = {
        "0_30k": {
          val: c.avgNetPrice0To30k,
          label: "IPEDS Avg. Net Price ($0–$30k income)",
        },
        "30_48k": {
          val: c.avgNetPrice30To48k,
          label: "IPEDS Avg. Net Price ($30k–$48k income)",
        },
        "48_75k": {
          val: c.avgNetPrice48To75k,
          label: "IPEDS Avg. Net Price ($48k–$75k income)",
        },
        "75_110k": {
          val: c.avgNetPrice75To110k,
          label: "IPEDS Avg. Net Price ($75k–$110k income)",
        },
        "110k_plus": {
          val: c.avgNetPrice110kPlus,
          label: "IPEDS Avg. Net Price ($110k+ income)",
        },
      };
      const picked = bracketMap[profile.familyIncomeBracket];
      if (picked?.val !== null && picked?.val !== undefined) {
        return { amount: picked.val, label: picked.label };
      }
    }
    if (
      c.avgNetPriceOverall !== null &&
      (profile.texasResident || u.ownership !== "PUBLIC")
    ) {
      return {
        amount: c.avgNetPriceOverall,
        label: "IPEDS Average Net Price (Title IV recipients)",
      };
    }
  }

  // Otherwise use Total Cost of Attendance (sticker COA), falling back to tuition
  if (profile.texasResident) {
    if (c.totalCostInStateOnCampus !== null) {
      return {
        amount: c.totalCostInStateOnCampus,
        label: "Estimated In-State Total Cost of Attendance",
      };
    }
    if (c.tuitionInState !== null) {
      return {
        amount: c.tuitionInState,
        label: "In-State Tuition & Fees (housing not reported)",
      };
    }
  } else {
    if (c.totalCostOutOfStateOnCampus !== null) {
      return {
        amount: c.totalCostOutOfStateOnCampus,
        label: "Estimated Out-of-State Total Cost of Attendance",
      };
    }
    if (c.tuitionOutOfState !== null) {
      return {
        amount: c.tuitionOutOfState,
        label: "Out-of-State Tuition & Fees (housing not reported)",
      };
    }
  }

  return { amount: null, label: "Cost data not available" };
}

function clampScore(v: number): number {
  return Math.max(0, Math.min(100, Math.round(v)));
}

function scoreProgramFit(
  u: UniversityRecord,
  profile: StudentMatchProfile,
  missingNotes: string[]
): { score: number; dataAvailable: boolean; explanation: string } {
  if (profile.preferredMajors.length === 0) {
    return {
      score: 72,
      dataAvailable: u.programs.length > 0,
      explanation:
        "No specific majors selected — scored neutrally across broad academic offerings.",
    };
  }
  if (u.programs.length === 0) {
    missingNotes.push("IPEDS program share data is not available for this institution.");
    return {
      score: 40,
      dataAvailable: false,
      explanation: "IPEDS academic program distribution is not available.",
    };
  }

  const wanted = profile.preferredMajors.map((m) => m.toLowerCase());
  const matched = u.programs.filter((p) =>
    wanted.some(
      (w) =>
        p.category.toLowerCase() === w ||
        p.programName.toLowerCase().includes(w)
    )
  );

  if (matched.length === 0) {
    return {
      score: 18,
      dataAvailable: true,
      explanation: `None of your selected majors (${profile.preferredMajors.slice(0, 2).join(", ")}) appear in IPEDS conferred degree shares.`,
    };
  }

  const coverageRatio = matched.length / wanted.length;
  const maxShare = Math.max(...matched.map((m) => m.shareOfDegrees ?? 0));
  const prominenceBonus = Math.min(20, maxShare * 140);
  const raw = 60 + coverageRatio * 24 + prominenceBonus;

  return {
    score: clampScore(raw),
    dataAvailable: true,
    explanation: `Offers ${matched.map((m) => m.category).slice(0, 3).join(", ")} (up to ${formatPercent(maxShare, 1)} of conferred degrees).`,
  };
}

function scoreAffordability(
  u: UniversityRecord,
  profile: StudentMatchProfile,
  costInfo: { amount: number | null; label: string },
  missingNotes: string[]
): { score: number; dataAvailable: boolean; explanation: string } {
  if (costInfo.amount === null) {
    missingNotes.push("Annual cost / net price data is not available.");
    return {
      score: 50,
      dataAvailable: false,
      explanation: "Cost data not reported in IPEDS; scored neutrally.",
    };
  }

  const budget = profile.annualBudget;
  if (budget === null || budget <= 0) {
    // Score relative to typical Texas annual costs ($5k–$55k)
    const relative = 100 - Math.min(80, Math.max(0, ((costInfo.amount - 6000) / 50000) * 80));
    return {
      score: clampScore(relative),
      dataAvailable: true,
      explanation: `${costInfo.label}: ${formatCurrency(costInfo.amount)}/yr (no target budget set).`,
    };
  }

  const ratio = costInfo.amount / budget;
  let raw: number;
  if (ratio <= 0.7) {
    raw = 100;
  } else if (ratio <= 1.0) {
    raw = 82 + (1.0 - ratio) * 60;
  } else if (ratio <= 1.25) {
    raw = 55 + (1.25 - ratio) * 108;
  } else if (ratio <= 1.6) {
    raw = 25 + (1.6 - ratio) * 85;
  } else {
    raw = Math.max(8, 25 - (ratio - 1.6) * 20);
  }

  const diff = costInfo.amount - budget;
  const diffText =
    diff <= 0
      ? `${formatCurrency(Math.abs(diff))} under your ${formatCurrency(budget)} budget`
      : `${formatCurrency(diff)} above your ${formatCurrency(budget)} budget`;

  return {
    score: clampScore(raw),
    dataAvailable: true,
    explanation: `${costInfo.label} is ${formatCurrency(costInfo.amount)}/yr (${diffText}).`,
  };
}

function normalizeGpaTo4(gpa: number, scale: number): number {
  if (scale <= 0) return Math.min(4.0, gpa);
  return Math.min(4.0, (gpa / scale) * 4.0);
}

function scoreAcademicAlignment(
  u: UniversityRecord,
  profile: StudentMatchProfile,
  missingNotes: string[]
): {
  score: number;
  dataAvailable: boolean;
  explanation: string;
  isAspirational: boolean;
} {
  const m = u.metrics;
  const studentSat =
    profile.satScore ??
    (profile.actScore !== null
      ? Math.round(590 + ((profile.actScore - 9) / 27) * 990)
      : null);
  const uniSat =
    m.satAverage ??
    (m.satReading25 !== null &&
    m.satReading75 !== null &&
    m.satMath25 !== null &&
    m.satMath75 !== null
      ? Math.round((m.satReading25 + m.satReading75 + m.satMath25 + m.satMath75) / 2)
      : null);

  // Texas Automatic Admission context (Top 10% Rule for Texas public universities; UT Austin Top 5%/6% statutory threshold)
  const qualifiesTxAuto =
    profile.texasResident &&
    u.institutionType === "PUBLIC_UNIVERSITY" &&
    profile.classRankPercentile !== null &&
    ((u.unitId === 228778 && profile.classRankPercentile <= 5) ||
      (u.unitId !== 228778 && profile.classRankPercentile <= 10));

  if (u.openAdmissions === true) {
    return {
      score: 88,
      dataAvailable: true,
      isAspirational: false,
      explanation:
        "Open-admissions institution — accessible academic entry pathway regardless of test scores.",
    };
  }

  const signals: number[] = [];
  const parts: string[] = [];
  let isAspirational = false;

  if (qualifiesTxAuto) {
    signals.push(96);
    parts.push(
      `Top ${profile.classRankPercentile}% class rank aligns with Texas public automatic admission policy (verify annual statutory cutoff).`
    );
  }

  if (studentSat !== null && uniSat !== null) {
    const diff = studentSat - uniSat;
    if (diff >= 50) {
      signals.push(94);
      parts.push(`Test score (${studentSat}) is above institutional midpoint (${uniSat}).`);
    } else if (diff >= -50) {
      signals.push(86);
      parts.push(`Test score (${studentSat}) aligns closely with institutional midpoint (${uniSat}).`);
    } else if (diff >= -140) {
      signals.push(64);
      isAspirational = true;
      parts.push(`Test score (${studentSat}) is below institutional midpoint (${uniSat}) — academic reach.`);
    } else {
      signals.push(38);
      isAspirational = true;
      parts.push(`Institutional SAT midpoint (${uniSat}) is significantly higher than entered score (${studentSat}).`);
    }
  }

  if (profile.gpa !== null && m.acceptanceRate !== null) {
    const gpa4 = normalizeGpaTo4(profile.gpa, profile.gpaScale || 4.0);
    // Align GPA expectation with historical selectivity (NOT an admission guarantee)
    const selectivityDemand =
      m.acceptanceRate < 0.2
        ? 3.85
        : m.acceptanceRate < 0.45
          ? 3.6
          : m.acceptanceRate < 0.7
            ? 3.25
            : 2.85;
    const gap = gpa4 - selectivityDemand;
    if (gap >= 0.1) {
      signals.push(92);
    } else if (gap >= -0.15) {
      signals.push(80);
    } else if (gap >= -0.45) {
      signals.push(58);
      if (m.acceptanceRate < 0.5) isAspirational = true;
    } else {
      signals.push(35);
      isAspirational = true;
    }
    parts.push(
      `Normalized GPA ${gpa4.toFixed(2)}/4.0 compared against ${formatPercent(m.acceptanceRate, 0)} historical acceptance rate.`
    );
  } else if (m.acceptanceRate !== null && m.acceptanceRate < 0.25) {
    isAspirational = true;
    signals.push(55);
    parts.push(
      `Highly selective institution (${formatPercent(m.acceptanceRate, 0)} acceptance rate); enter GPA/SAT for closer alignment.`
    );
  }

  if (signals.length === 0) {
    missingNotes.push(
      "Academic profile alignment relies on partial data (add GPA/SAT or check institution test-optional disclosures)."
    );
    return {
      score: 65,
      dataAvailable: m.acceptanceRate !== null || uniSat !== null,
      isAspirational,
      explanation:
        "Insufficient overlapping academic metrics; scored neutrally. Match score is not an admission probability.",
    };
  }

  const avg = signals.reduce((a, b) => a + b, 0) / signals.length;
  return {
    score: clampScore(avg),
    dataAvailable: true,
    isAspirational,
    explanation: parts.join(" "),
  };
}

function scoreOutcomes(
  u: UniversityRecord,
  missingNotes: string[]
): { score: number; dataAvailable: boolean; explanation: string } {
  const m = u.metrics;
  const components: number[] = [];
  const details: string[] = [];

  if (m.graduationRate6Yr !== null) {
    components.push(Math.min(100, m.graduationRate6Yr * 110));
    details.push(`${formatPercent(m.graduationRate6Yr, 0)} graduation rate`);
  }
  if (m.retentionRate !== null) {
    components.push(Math.min(100, m.retentionRate * 105));
    details.push(`${formatPercent(m.retentionRate, 0)} retention`);
  }
  if (m.medianEarnings10Yr !== null) {
    // Scale $25k -> 25, $80k+ -> 100
    const earnScore = Math.max(
      15,
      Math.min(100, ((m.medianEarnings10Yr - 20000) / 60000) * 85 + 15)
    );
    components.push(earnScore);
    details.push(`${formatCurrency(m.medianEarnings10Yr)} 10-yr median earnings`);
  }

  if (components.length === 0) {
    missingNotes.push("Graduation and earnings outcome metrics are not available.");
    return {
      score: 50,
      dataAvailable: false,
      explanation: "Outcome metrics not reported in College Scorecard.",
    };
  }

  const avg = components.reduce((a, b) => a + b, 0) / components.length;
  return {
    score: clampScore(avg),
    dataAvailable: true,
    explanation: details.join(" · "),
  };
}

function scoreLocation(
  u: UniversityRecord,
  profile: StudentMatchProfile,
  distanceMiles: number | null
): { score: number; dataAvailable: boolean; explanation: string } {
  const hasPrefs =
    profile.preferredCities.length > 0 ||
    profile.preferredRegions.length > 0 ||
    (profile.maxDistanceMiles !== null && distanceMiles !== null);

  if (!hasPrefs) {
    return {
      score: 78,
      dataAvailable: true,
      explanation: `Located in ${u.city}, TX (${u.region}). No strict location constraints set.`,
    };
  }

  let score = 50;
  const notes: string[] = [];

  if (
    profile.preferredCities.some(
      (c) => c.toLowerCase() === u.city.toLowerCase()
    )
  ) {
    score = 100;
    notes.push(`In your preferred city (${u.city})`);
  } else if (profile.preferredRegions.includes(u.region)) {
    score = 88;
    notes.push(`In your preferred region (${u.region})`);
  } else if (
    profile.preferredCities.length > 0 ||
    profile.preferredRegions.length > 0
  ) {
    score = 42;
    notes.push(`Located in ${u.city} (${u.region})`);
  }

  if (profile.maxDistanceMiles !== null && distanceMiles !== null) {
    if (distanceMiles <= profile.maxDistanceMiles) {
      score = Math.max(score, 90);
      notes.push(`~${distanceMiles} mi from ZIP ${profile.studentZip}`);
    } else {
      const over = distanceMiles - profile.maxDistanceMiles;
      const distScore = Math.max(15, 75 - over * 0.25);
      score = Math.min(score, distScore);
      notes.push(
        `~${distanceMiles} mi from ZIP ${profile.studentZip} (beyond ${profile.maxDistanceMiles} mi target)`
      );
    }
  }

  return {
    score: clampScore(score),
    dataAvailable: true,
    explanation: notes.join(" · "),
  };
}

function scoreCampusEnvironment(
  u: UniversityRecord,
  profile: StudentMatchProfile
): { score: number; dataAvailable: boolean; explanation: string } {
  const checks: Array<{ matched: boolean; label: string }> = [];

  if (profile.institutionTypes.length > 0) {
    checks.push({
      matched: profile.institutionTypes.includes(u.institutionType),
      label: "institution type",
    });
  }
  if (profile.campusSizes.length > 0) {
    checks.push({
      matched: profile.campusSizes.includes(u.campusSize),
      label: `campus size (${u.campusSize})`,
    });
  }
  if (profile.campusSettings.length > 0) {
    checks.push({
      matched: profile.campusSettings.includes(u.campusSetting),
      label: "campus setting",
    });
  }
  if (profile.housingPreference === "On-Campus") {
    checks.push({
      matched: u.housingAvailable === true,
      label: "on-campus housing",
    });
  }

  if (checks.length === 0) {
    return {
      score: 78,
      dataAvailable: true,
      explanation: `${u.campusSize} campus in ${u.city} — flexible environment preferences.`,
    };
  }

  const hits = checks.filter((c) => c.matched).length;
  const ratio = hits / checks.length;
  const raw = 25 + ratio * 75;
  const matchedLabels = checks.filter((c) => c.matched).map((c) => c.label);

  return {
    score: clampScore(raw),
    dataAvailable: true,
    explanation:
      matchedLabels.length > 0
        ? `Matches ${matchedLabels.join(", ")} (${hits}/${checks.length} environment criteria).`
        : `Does not match preferred ${checks.map((c) => c.label).join(", ")}.`,
  };
}

export function computeUniversityMatch(
  u: UniversityRecord,
  profile: StudentMatchProfile
): MatchRecommendation {
  const norm = normalizeWeights(profile.weights);
  const missingDataNotes: string[] = [];

  const studentCoords = lookupTexasZipCoordinates(profile.studentZip);
  const distanceMiles =
    studentCoords && u.latitude !== null && u.longitude !== null
      ? haversineDistanceMiles(
          studentCoords.lat,
          studentCoords.lon,
          u.latitude,
          u.longitude
        )
      : null;

  const costInfo = selectEstimatedAnnualCost(u, profile);

  const prog = scoreProgramFit(u, profile, missingDataNotes);
  const aff = scoreAffordability(u, profile, costInfo, missingDataNotes);
  const acad = scoreAcademicAlignment(u, profile, missingDataNotes);
  const out = scoreOutcomes(u, missingDataNotes);
  const loc = scoreLocation(u, profile, distanceMiles);
  const env = scoreCampusEnvironment(u, profile);

  const factors: FactorScoreDetail[] = [
    {
      key: "programFit",
      label: "Program Fit",
      rawScore: prog.score,
      weightNormalized: norm.programFit,
      weightedPoints: Number((prog.score * norm.programFit).toFixed(1)),
      dataAvailable: prog.dataAvailable,
      explanation: prog.explanation,
    },
    {
      key: "affordability",
      label: "Affordability",
      rawScore: aff.score,
      weightNormalized: norm.affordability,
      weightedPoints: Number((aff.score * norm.affordability).toFixed(1)),
      dataAvailable: aff.dataAvailable,
      explanation: aff.explanation,
    },
    {
      key: "academicAlignment",
      label: "Academic Alignment",
      rawScore: acad.score,
      weightNormalized: norm.academicAlignment,
      weightedPoints: Number((acad.score * norm.academicAlignment).toFixed(1)),
      dataAvailable: acad.dataAvailable,
      explanation: acad.explanation,
    },
    {
      key: "outcomes",
      label: "Graduation & Outcomes",
      rawScore: out.score,
      weightNormalized: norm.outcomes,
      weightedPoints: Number((out.score * norm.outcomes).toFixed(1)),
      dataAvailable: out.dataAvailable,
      explanation: out.explanation,
    },
    {
      key: "location",
      label: "Location & Distance",
      rawScore: loc.score,
      weightNormalized: norm.location,
      weightedPoints: Number((loc.score * norm.location).toFixed(1)),
      dataAvailable: loc.dataAvailable,
      explanation: loc.explanation,
    },
    {
      key: "campusEnvironment",
      label: "Campus Environment",
      rawScore: env.score,
      weightNormalized: norm.campusEnvironment,
      weightedPoints: Number((env.score * norm.campusEnvironment).toFixed(1)),
      dataAvailable: env.dataAvailable,
      explanation: env.explanation,
    },
  ];

  const overallScore = clampScore(
    factors.reduce((sum, f) => sum + f.rawScore * f.weightNormalized, 0)
  );

  // Build explainable reasons (top positive factors) and tradeoffs (lowest factors)
  const reasons: string[] = [];
  const tradeoffs: string[] = [];

  for (const f of [...factors].sort((a, b) => b.rawScore - a.rawScore)) {
    if (f.rawScore >= 78 && reasons.length < 3) {
      reasons.push(`${f.label}: ${f.explanation}`);
    }
  }
  for (const f of [...factors].sort((a, b) => a.rawScore - b.rawScore)) {
    if (f.rawScore < 62 && tradeoffs.length < 3) {
      tradeoffs.push(`${f.label}: ${f.explanation}`);
    }
  }

  if (reasons.length === 0) {
    reasons.push(
      `Balanced profile across available IPEDS factors in ${u.city}, TX.`
    );
  }

  // Categorize deterministically
  let category: RecommendationCategory;
  if (acad.isAspirational && overallScore >= 58) {
    category = "ACADEMIC_ASPIRATION";
  } else if (aff.score >= 85 && out.score >= 58 && overallScore >= 65) {
    category = overallScore >= 78 ? "BEST_MATCH" : "BEST_VALUE";
  } else if (overallScore >= 75) {
    category = "BEST_MATCH";
  } else if (aff.score >= 82 && overallScore >= 58) {
    category = "BEST_VALUE";
  } else {
    category = "ADDITIONAL_OPTION";
  }

  const availableCount = factors.filter((f) => f.dataAvailable).length;
  const dataCompletenessPercent = Math.round(
    (availableCount / factors.length) * 100
  );

  return {
    university: u,
    overallScore,
    category,
    factors,
    reasons,
    tradeoffs,
    missingDataNotes,
    estimatedAnnualCost: costInfo.amount,
    costEstimateLabel: costInfo.label,
    distanceMiles,
    dataCompletenessPercent,
  };
}

export function generateMatchRecommendations(
  universities: UniversityRecord[],
  profile: StudentMatchProfile,
  limit = 40
): {
  all: MatchRecommendation[];
  bestMatches: MatchRecommendation[];
  bestValue: MatchRecommendation[];
  academicAspirations: MatchRecommendation[];
  additionalOptions: MatchRecommendation[];
  normalizedWeights: PriorityWeights;
} {
  // Filter to institutions with at least basic cost or metric data so results are meaningful
  const scored = universities
    .filter(
      (u) =>
        u.costs.tuitionInState !== null ||
        u.costs.avgNetPriceOverall !== null ||
        u.metrics.undergradEnrollment !== null
    )
    .map((u) => computeUniversityMatch(u, profile))
    .sort((a, b) => {
      if (b.overallScore !== a.overallScore) {
        return b.overallScore - a.overallScore;
      }
      return (
        (b.university.metrics.undergradEnrollment ?? 0) -
        (a.university.metrics.undergradEnrollment ?? 0)
      );
    });

  const top = scored.slice(0, limit);

  return {
    all: top,
    bestMatches: top.filter((r) => r.category === "BEST_MATCH").slice(0, 12),
    bestValue: top.filter((r) => r.category === "BEST_VALUE").slice(0, 10),
    academicAspirations: top
      .filter((r) => r.category === "ACADEMIC_ASPIRATION")
      .slice(0, 8),
    additionalOptions: top
      .filter((r) => r.category === "ADDITIONAL_OPTION")
      .slice(0, 10),
    normalizedWeights: normalizeWeights(profile.weights),
  };
}
