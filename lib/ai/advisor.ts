import OpenAI, { AzureOpenAI } from "openai";
import type { ScholarshipRecord, UniversityRecord } from "../types";
import { getAllUniversities, getDatasetMetadata } from "../data/universities";
import { VERIFIED_TEXAS_SCHOLARSHIPS } from "../data/scholarships-verified";
import {
  formatCurrency,
  formatInstitutionType,
  formatPercent,
} from "../utils";

export interface AdvisorCitation {
  title: string;
  url: string;
  reportingYear: string;
  type: "university" | "scholarship" | "policy";
  slug?: string;
}

export interface AdvisorResponse {
  answer: string;
  mode: "openai" | "azure_openai" | "grounded_retrieval";
  citations: AdvisorCitation[];
  matchedUniversities: Array<{
    slug: string;
    name: string;
    city: string;
    tuitionInState: number | null;
    avgNetPrice: number | null;
    acceptanceRate: number | null;
    graduationRate6Yr: number | null;
  }>;
  matchedScholarships: Array<{
    slug: string;
    name: string;
    provider: string;
    amountDisplay: string;
    officialUrl: string;
  }>;
  uncertaintyNotice: string;
}

interface AdvisorStudentContext {
  texasResident?: boolean;
  annualBudget?: number | null;
  preferredMajors?: string[];
  preferredRegions?: string[];
  savedSlugs?: string[];
}

function retrieveGroundedRecords(
  query: string,
  studentContext?: AdvisorStudentContext
): {
  universities: UniversityRecord[];
  scholarships: ScholarshipRecord[];
} {
  const all = getAllUniversities();
  const q = query.toLowerCase();
  const tokens = q
    .replace(/[^a-z0-9\s&]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 2);

  // Detect budget mention in query (e.g., "under $20,000" or "under 15k")
  let queryBudget: number | null = studentContext?.annualBudget ?? null;
  const kMatch = q.match(/(?:under|below|less than|max)\s*\$?(\d{1,3})\s*k\b/);
  const numMatch = q.match(/(?:under|below|less than|max)\s*\$?(\d{1,2},?\d{3})\b/);
  if (kMatch) queryBudget = Number(kMatch[1]) * 1000;
  else if (numMatch) queryBudget = Number(numMatch[1].replace(",", ""));

  const wantsCommunity = /community college|2-year|two-year|associate|transfer/i.test(q);
  const wantsTechnical = /technical|trade|welding|aviation|tstc/i.test(q);
  const wantsPrivate = /private/i.test(q);
  const wantsPublic = /public/i.test(q);
  const wantsAffordable = /cheap|afford|budget|low cost|net price|inexpensive|best value|free tuition/i.test(q);

  const scored = all.map((u) => {
    let score = 0;
    const nameL = u.name.toLowerCase();
    const aliasL = (u.alias ?? "").toLowerCase();
    const cityL = u.city.toLowerCase();
    const regionL = u.region.toLowerCase();

    // Direct name/alias mention
    if (q.includes(nameL) || (aliasL && aliasL.length >= 2 && new RegExp(`\\b${aliasL.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(q))) {
      score += 120;
    }
    // Common Texas abbreviations
    if (/\but austin\b|\butexas\b/i.test(q) && u.unitId === 228778) score += 130;
    if (/\btamu\b|\btexas a&m\b|\baggies\b/i.test(q) && u.unitId === 228723) score += 130;
    if (/\butd\b|\but dallas\b/i.test(q) && u.unitId === 228787) score += 130;
    if (/\butsa\b/i.test(q) && u.unitId === 229027) score += 130;
    if (/\buta\b|\but arlington\b/i.test(q) && u.unitId === 228769) score += 130;
    if (/\butep\b/i.test(q) && u.unitId === 228796) score += 130;
    if (/\buh\b|\buniversity of houston\b/i.test(q) && u.unitId === 225511) score += 120;
    if (/\bsmu\b/i.test(q) && u.unitId === 228246) score += 130;
    if (/\btcu\b/i.test(q) && u.unitId === 228875) score += 130;
    if (/\bunt\b/i.test(q) && u.unitId === 227216) score += 130;
    if (/\btxst\b|\btexas state\b/i.test(q) && u.unitId === 228459) score += 120;
    if (/\bttu\b|\btexas tech\b/i.test(q) && u.unitId === 229115) score += 120;
    if (/\brice\b/i.test(q) && u.unitId === 227757) score += 120;
    if (/\bbaylor\b/i.test(q) && u.unitId === 223232) score += 120;
    if (/\bacc\b|\baustin community\b/i.test(q) && u.unitId === 222983) score += 120;
    if (/\btstc\b/i.test(q) && u.unitId === 229063) score += 120;

    for (const tok of tokens) {
      if (nameL.includes(tok)) score += 16;
      if (cityL.includes(tok)) score += 18;
      if (regionL.includes(tok)) score += 12;
      for (const p of u.programs) {
        if (
          p.category.toLowerCase().includes(tok) ||
          p.programName.toLowerCase().includes(tok)
        ) {
          score += 22 + Math.round((p.shareOfDegrees ?? 0) * 40);
          break;
        }
      }
    }

    // Student context boosts
    if (studentContext?.savedSlugs?.includes(u.slug)) score += 12;
    if (studentContext?.preferredRegions?.includes(u.region)) score += 8;
    if (studentContext?.preferredMajors?.length) {
      const hasPrefMajor = u.programs.some((p) =>
        studentContext.preferredMajors!.some(
          (m) => p.category.toLowerCase() === m.toLowerCase()
        )
      );
      if (hasPrefMajor) score += 12;
    }

    if (wantsCommunity && u.institutionType === "COMMUNITY_COLLEGE") score += 35;
    if (wantsTechnical && u.institutionType === "TECHNICAL_COLLEGE") score += 35;
    if (wantsPrivate && u.ownership === "PRIVATE_NONPROFIT") score += 25;
    if (wantsPublic && u.ownership === "PUBLIC") score += 20;

    if (queryBudget !== null) {
      const cost =
        u.costs.avgNetPriceOverall ??
        u.costs.totalCostInStateOnCampus ??
        u.costs.tuitionInState;
      if (cost !== null && cost <= queryBudget) score += 28;
      else if (cost !== null && cost > queryBudget * 1.4) score -= 20;
    }

    if (wantsAffordable && u.costs.avgNetPriceOverall !== null && u.costs.avgNetPriceOverall < 16000) {
      score += 24;
    }

    if (u.isFeatured) score += 10;

    return { university: u, score };
  });

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return (
      (b.university.metrics.undergradEnrollment ?? 0) -
      (a.university.metrics.undergradEnrollment ?? 0)
    );
  });

  const topUnis = scored.slice(0, 6).map((s) => s.university);

  const matchedScholarships = VERIFIED_TEXAS_SCHOLARSHIPS.filter((s) => {
    const text = `${s.name} ${s.provider} ${s.universityName ?? ""} ${s.eligibilitySummary}`.toLowerCase();
    if (/scholarship|grant|aid|fafsa|tasfa|pell|tuition|promise|terry|hazlewood|afford/i.test(q)) {
      if (topUnis.some((u) => s.universitySlug === u.slug)) return true;
      return tokens.some((t) => text.includes(t)) || s.universitySlug === null;
    }
    return topUnis.some((u) => s.universitySlug === u.slug);
  }).slice(0, 4);

  return { universities: topUnis, scholarships: matchedScholarships };
}

function buildDeterministicGroundedAnswer(
  query: string,
  universities: UniversityRecord[],
  scholarships: ScholarshipRecord[],
  studentContext?: AdvisorStudentContext
): string {
  const q = query.toLowerCase();
  const lines: string[] = [];

  if (/top 10%|automatic admission|auto admit/i.test(q)) {
    lines.push(
      "### Texas Automatic Admission Policy (Top 10% Rule)",
      "Under Texas Education Code §51.803, eligible Texas high school graduates who finish in the **top 10%** of their class at an accredited Texas high school generally qualify for automatic admission to Texas public four-year universities (except **UT Austin**, which operates under a statutory cap — verify the current class-rank threshold directly on [UT Austin Admissions](https://admissions.utexas.edu/)).",
      ""
    );
  }

  if (/fafsa|tasfa|financial aid|deadline/i.test(q)) {
    lines.push(
      "### Texas Financial Aid Filing (FAFSA & TASFA)",
      "- **Texas Priority Financial Aid Deadline:** Historically **January 15** for Texas public universities (check each campus for exact annual priority dates).",
      "- **FAFSA** is for U.S. citizens and eligible non-citizens ([studentaid.gov](https://studentaid.gov/)); **TASFA** is for eligible Texas residents who do not qualify for federal aid ([THECB](https://www.highered.texas.gov/)).",
      ""
    );
  }

  lines.push("### Grounded Texas Institutions Matching Your Question");
  if (universities.length === 0) {
    lines.push(
      "No matching institutions were found in the verified Texas IPEDS dataset for that exact query. Try broadening your city, major, or budget criteria in the [University Explorer](/universities)."
    );
  } else {
    for (const u of universities.slice(0, 5)) {
      const topMajors = u.programs
        .slice(0, 3)
        .map((p) => p.category)
        .join(", ");
      lines.push(
        `- **${u.name}** (${u.city}, TX · ${formatInstitutionType(u.institutionType)})`,
        `  - **In-State Tuition:** ${formatCurrency(u.costs.tuitionInState)} · **Avg. Net Price:** ${formatCurrency(u.costs.avgNetPriceOverall)} · **Acceptance Rate:** ${formatPercent(u.metrics.acceptanceRate, 0)} · **6-Yr Graduation Rate:** ${formatPercent(u.metrics.graduationRate6Yr, 0)}`,
        `  - **10-Yr Median Earnings:** ${formatCurrency(u.metrics.medianEarnings10Yr)}${topMajors ? ` · **Top IPEDS Programs:** ${topMajors}` : ""}`
      );
    }
  }

  if (scholarships.length > 0) {
    lines.push("", "### Relevant Verified Texas Aid & Scholarships");
    for (const s of scholarships) {
      lines.push(
        `- **${s.name}** (${s.provider}): ${s.amountDisplay} — Deadline: ${s.deadline}.`
      );
    }
  }

  if (studentContext?.annualBudget) {
    lines.push(
      "",
      `*Filtered with your saved annual budget target of ${formatCurrency(studentContext.annualBudget)} (${studentContext.texasResident === false ? "Out-of-State" : "Texas Resident"}). Always run each school's official Net Price Calculator before deciding.*`
    );
  }

  lines.push(
    "",
    "> **Note:** Currently running in **Verified Retrieval Mode** (no external LLM API key configured). Every statistic above comes directly from the ingested U.S. Department of Education College Scorecard / IPEDS dataset and verified THECB sources — zero fabricated figures."
  );

  return lines.join("\n");
}

function getLlmClient(): {
  client: OpenAI;
  model: string;
  mode: "openai" | "azure_openai";
} | null {
  const provider = (process.env.AI_PROVIDER || "").toLowerCase();

  if (
    provider === "azure" &&
    process.env.AZURE_OPENAI_ENDPOINT &&
    process.env.AZURE_OPENAI_API_KEY &&
    process.env.AZURE_OPENAI_DEPLOYMENT
  ) {
    const client = new AzureOpenAI({
      endpoint: process.env.AZURE_OPENAI_ENDPOINT,
      apiKey: process.env.AZURE_OPENAI_API_KEY,
      apiVersion: process.env.AZURE_OPENAI_API_VERSION || "2024-10-21",
      deployment: process.env.AZURE_OPENAI_DEPLOYMENT,
    });
    return {
      client,
      model: process.env.AZURE_OPENAI_DEPLOYMENT,
      mode: "azure_openai",
    };
  }

  if (
    (provider === "openai" || (!provider && process.env.OPENAI_API_KEY)) &&
    process.env.OPENAI_API_KEY
  ) {
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    return {
      client,
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      mode: "openai",
    };
  }

  return null;
}

export async function runGroundedAdvisor(
  message: string,
  history: Array<{ role: "user" | "assistant"; content: string }>,
  studentContext?: AdvisorStudentContext
): Promise<AdvisorResponse> {
  const meta = getDatasetMetadata();
  const { universities, scholarships } = retrieveGroundedRecords(
    message,
    studentContext
  );

  const citations: AdvisorCitation[] = universities.slice(0, 5).map((u) => ({
    title: `${u.name} — College Scorecard / IPEDS (UNITID ${u.unitId})`,
    url: u.sourceUrl,
    reportingYear: u.reportingYear,
    type: "university",
    slug: u.slug,
  }));

  for (const s of scholarships) {
    citations.push({
      title: `${s.name} — ${s.provider}`,
      url: s.officialUrl,
      reportingYear: s.reportingYear,
      type: "scholarship",
    });
  }

  const matchedUniversities = universities.slice(0, 5).map((u) => ({
    slug: u.slug,
    name: u.name,
    city: u.city,
    tuitionInState: u.costs.tuitionInState,
    avgNetPrice: u.costs.avgNetPriceOverall,
    acceptanceRate: u.metrics.acceptanceRate,
    graduationRate6Yr: u.metrics.graduationRate6Yr,
  }));

  const matchedScholarships = scholarships.map((s) => ({
    slug: s.slug,
    name: s.name,
    provider: s.provider,
    amountDisplay: s.amountDisplay,
    officialUrl: s.officialUrl,
  }));

  const uncertaintyNotice = `Grounded in ${meta.name} (${meta.reportingYear}) and THECB official guidance. Missing values are explicitly stated as "Not available". Admissions decisions and personalized financial aid offers are determined solely by each institution.`;

  const llm = getLlmClient();
  if (!llm) {
    return {
      answer: buildDeterministicGroundedAnswer(
        message,
        universities,
        scholarships,
        studentContext
      ),
      mode: "grounded_retrieval",
      citations,
      matchedUniversities,
      matchedScholarships,
      uncertaintyNotice,
    };
  }

  const contextPayload = {
    reportingYear: meta.reportingYear,
    studentPreferences: {
      texasResident: studentContext?.texasResident ?? true,
      annualBudget: studentContext?.annualBudget ?? null,
      preferredMajors: studentContext?.preferredMajors ?? [],
      preferredRegions: studentContext?.preferredRegions ?? [],
    },
    verifiedUniversities: universities.map((u) => ({
      name: u.name,
      unitId: u.unitId,
      city: u.city,
      region: u.region,
      type: formatInstitutionType(u.institutionType),
      tuitionInState: u.costs.tuitionInState,
      tuitionOutOfState: u.costs.tuitionOutOfState,
      totalCostInStateOnCampus: u.costs.totalCostInStateOnCampus,
      avgNetPriceOverall: u.costs.avgNetPriceOverall,
      acceptanceRate: u.metrics.acceptanceRate,
      satAverage: u.metrics.satAverage,
      actMidpoint: u.metrics.actMidpoint,
      graduationRate6Yr: u.metrics.graduationRate6Yr,
      retentionRate: u.metrics.retentionRate,
      undergradEnrollment: u.metrics.undergradEnrollment,
      medianEarnings10Yr: u.metrics.medianEarnings10Yr,
      topPrograms: u.programs.slice(0, 5).map((p) => p.category),
      sourceUrl: u.sourceUrl,
      websiteUrl: u.websiteUrl,
    })),
    verifiedScholarships: scholarships.map((s) => ({
      name: s.name,
      provider: s.provider,
      amountDisplay: s.amountDisplay,
      deadline: s.deadline,
      eligibilitySummary: s.eligibilitySummary,
      officialUrl: s.officialUrl,
    })),
  };

  try {
    const completion = await llm.client.chat.completions.create({
      model: llm.model,
      temperature: 0.2,
      max_tokens: 800,
      messages: [
        {
          role: "system",
          content: `You are Texas EduPath's Grounded College Admissions Advisor for Texas high school students.
STRICT RULES:
1. Only cite statistics present in the VERIFIED_CONTEXT JSON below. NEVER invent tuition, acceptance rates, SAT ranges, deadlines, or scholarships.
2. If a number is null or absent in VERIFIED_CONTEXT, explicitly state "Not available in current IPEDS data" and direct the student to the official university website.
3. NEVER guarantee admission or fabricate admission probability percentages.
4. Distinguish clearly between sticker tuition, total Cost of Attendance (COA), and IPEDS Average Net Price.
5. Keep formatting clean with concise markdown headings and bullet points. Mention the reporting year (${meta.reportingYear}) when citing figures.

VERIFIED_CONTEXT:
${JSON.stringify(contextPayload)}`,
        },
        ...history.slice(-6).map((h) => ({
          role: h.role,
          content: h.content,
        })),
        { role: "user", content: message },
      ],
    });

    const answer =
      completion.choices[0]?.message?.content?.trim() ||
      buildDeterministicGroundedAnswer(
        message,
        universities,
        scholarships,
        studentContext
      );

    return {
      answer,
      mode: llm.mode,
      citations,
      matchedUniversities,
      matchedScholarships,
      uncertaintyNotice,
    };
  } catch {
    // Graceful degradation if API key fails or times out
    return {
      answer: buildDeterministicGroundedAnswer(
        message,
        universities,
        scholarships,
        studentContext
      ),
      mode: "grounded_retrieval",
      citations,
      matchedUniversities,
      matchedScholarships,
      uncertaintyNotice,
    };
  }
}
