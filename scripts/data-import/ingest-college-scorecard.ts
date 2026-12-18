import fs from "fs";
import path from "path";
import type {
  AcademicProgramRecord,
  CampusSetting,
  DegreeLevel,
  InstitutionType,
  OwnershipType,
  UniversityRecord,
} from "../../lib/types";
import { classifyTexasRegion } from "../../lib/data/texas-geo";
import { normalizeUrl, slugify } from "../../lib/utils";

/**
 * Authoritative Texas Institution Data Ingestion Script
 * Source: U.S. Department of Education College Scorecard / IPEDS API
 * https://collegescorecard.ed.gov/data/
 * https://nces.ed.gov/ipeds/
 *
 * Usage:
 *   npm run data:ingest
 * Optional env:
 *   COLLEGE_SCORECARD_API_KEY=<data.gov API key> (falls back to DEMO_KEY)
 */

const API_BASE = "https://api.data.gov/ed/collegescorecard/v1/schools";
const REPORTING_YEAR = "2023-24 IPEDS / Latest College Scorecard Release";
const SOURCE_URL = "https://collegescorecard.ed.gov/data/";

const FEATURED_UNIT_IDS = new Set<number>([
  228778, // The University of Texas at Austin
  228723, // Texas A&M University-College Station
  227757, // Rice University
  225511, // University of Houston
  228787, // The University of Texas at Dallas
  229115, // Texas Tech University
  223232, // Baylor University
  228246, // Southern Methodist University
  228875, // Texas Christian University
  228459, // Texas State University
  227216, // University of North Texas
  229027, // The University of Texas at San Antonio
  228769, // The University of Texas at Arlington
  228796, // The University of Texas at El Paso
  227526, // Prairie View A&M University
  222983, // Austin Community College District
  225432, // Houston Community College
  224226, // Dallas College
  229063, // Texas State Technical College
  228981, // Trinity University
]);

const PROGRAM_FIELDS: Array<{
  apiKey: string;
  cipCode: string;
  programName: string;
  category: string;
}> = [
  { apiKey: "computer", cipCode: "11", programName: "Computer & Information Sciences", category: "Computer Science" },
  { apiKey: "engineering", cipCode: "14", programName: "Engineering", category: "Engineering" },
  { apiKey: "engineering_technology", cipCode: "15", programName: "Engineering Technologies & Applied Trades", category: "Engineering Technology" },
  { apiKey: "business_marketing", cipCode: "52", programName: "Business, Management & Marketing", category: "Business" },
  { apiKey: "health", cipCode: "51", programName: "Health Professions & Nursing", category: "Health & Nursing" },
  { apiKey: "biological", cipCode: "26", programName: "Biological & Biomedical Sciences", category: "Biology & Pre-Med" },
  { apiKey: "mathematics", cipCode: "27", programName: "Mathematics & Statistics", category: "Mathematics & Data" },
  { apiKey: "physical_science", cipCode: "40", programName: "Physical Sciences (Chemistry, Physics, Geology)", category: "Physical Sciences" },
  { apiKey: "psychology", cipCode: "42", programName: "Psychology", category: "Psychology" },
  { apiKey: "social_science", cipCode: "45", programName: "Social Sciences & Economics", category: "Social Sciences & Economics" },
  { apiKey: "education", cipCode: "13", programName: "Education & Teaching", category: "Education" },
  { apiKey: "communication", cipCode: "09", programName: "Communication, Journalism & Media", category: "Communications & Media" },
  { apiKey: "visual_performing", cipCode: "50", programName: "Visual & Performing Arts", category: "Arts & Design" },
  { apiKey: "architecture", cipCode: "04", programName: "Architecture & Urban Planning", category: "Architecture" },
  { apiKey: "agriculture", cipCode: "01", programName: "Agriculture & Veterinary Sciences", category: "Agriculture & Environmental" },
  { apiKey: "resources", cipCode: "03", programName: "Natural Resources & Environmental Science", category: "Agriculture & Environmental" },
  { apiKey: "legal", cipCode: "22", programName: "Legal Professions & Pre-Law Studies", category: "Law & Public Policy" },
  { apiKey: "public_administration_social_service", cipCode: "44", programName: "Public Administration & Social Work", category: "Law & Public Policy" },
  { apiKey: "english", cipCode: "23", programName: "English Language & Literature", category: "Humanities & Liberal Arts" },
  { apiKey: "history", cipCode: "54", programName: "History", category: "Humanities & Liberal Arts" },
  { apiKey: "humanities", cipCode: "24", programName: "Liberal Arts & General Studies", category: "Humanities & Liberal Arts" },
  { apiKey: "security_law_enforcement", cipCode: "43", programName: "Criminal Justice & Homeland Security", category: "Criminal Justice" },
  { apiKey: "parks_recreation_fitness", cipCode: "31", programName: "Kinesiology, Exercise Science & Sports", category: "Kinesiology & Sports" },
  { apiKey: "mechanic_repair_technology", cipCode: "47", programName: "Mechanic, Aviation & Repair Technologies", category: "Skilled Trades & Technical" },
  { apiKey: "construction", cipCode: "46", programName: "Construction Trades", category: "Skilled Trades & Technical" },
  { apiKey: "precision_production", cipCode: "48", programName: "Welding & Precision Manufacturing", category: "Skilled Trades & Technical" },
  { apiKey: "transportation", cipCode: "49", programName: "Transportation & Aviation Operations", category: "Skilled Trades & Technical" },
  { apiKey: "personal_culinary", cipCode: "12", programName: "Culinary & Hospitality Services", category: "Hospitality & Culinary" },
];

const CORE_FIELDS = [
  "id",
  "ope6_id",
  "ope8_id",
  "school.name",
  "school.alias",
  "school.city",
  "school.state",
  "school.zip",
  "school.school_url",
  "school.price_calculator_url",
  "school.ownership",
  "school.degrees_awarded.predominant",
  "school.degrees_awarded.highest",
  "school.locale",
  "school.institutional_characteristics.level",
  "location.lat",
  "location.lon",
  "latest.admissions.admission_rate.overall",
  "latest.admissions.sat_scores.25th_percentile.critical_reading",
  "latest.admissions.sat_scores.75th_percentile.critical_reading",
  "latest.admissions.sat_scores.25th_percentile.math",
  "latest.admissions.sat_scores.75th_percentile.math",
  "latest.admissions.sat_scores.average.overall",
  "latest.admissions.act_scores.25th_percentile.cumulative",
  "latest.admissions.act_scores.75th_percentile.cumulative",
  "latest.admissions.act_scores.midpoint.cumulative",
  "latest.cost.tuition.in_state",
  "latest.cost.tuition.out_of_state",
  "latest.cost.attendance.academic_year",
  "latest.cost.booksupply",
  "latest.cost.roomboard.oncampus",
  "latest.cost.roomboard.offcampus",
  "latest.cost.otherexpense.oncampus",
  "latest.cost.avg_net_price.overall",
  "latest.cost.net_price.public.by_income_level.0-30000",
  "latest.cost.net_price.public.by_income_level.30001-48000",
  "latest.cost.net_price.public.by_income_level.48001-75000",
  "latest.cost.net_price.public.by_income_level.75001-110000",
  "latest.cost.net_price.public.by_income_level.110001-plus",
  "latest.cost.net_price.private.by_income_level.0-30000",
  "latest.cost.net_price.private.by_income_level.30001-48000",
  "latest.cost.net_price.private.by_income_level.48001-75000",
  "latest.cost.net_price.private.by_income_level.75001-110000",
  "latest.cost.net_price.private.by_income_level.110001-plus",
  "latest.completion.rate_suppressed.overall",
  "latest.completion.rate_suppressed.four_year",
  "latest.completion.completion_rate_4yr_150nt",
  "latest.completion.completion_rate_less_than_4yr_150nt",
  "latest.student.retention_rate.four_year.full_time",
  "latest.student.retention_rate.lt_four_year.full_time",
  "latest.student.size",
  "latest.student.grad_students",
  "latest.student.demographics.student_faculty_ratio",
  "latest.aid.pell_grant_rate",
  "latest.aid.federal_loan_rate",
  "latest.aid.median_debt.completers.overall",
  "latest.earnings.6_yrs_after_entry.median",
  "latest.earnings.10_yrs_after_entry.median",
  "latest.repayment.3_yr_repayment.overall",
  ...PROGRAM_FIELDS.map((p) => `latest.academics.program_percentage.${p.apiKey}`),
];

function mapOwnership(code: number | null): OwnershipType {
  if (code === 1) return "PUBLIC";
  if (code === 2) return "PRIVATE_NONPROFIT";
  return "PRIVATE_FOR_PROFIT";
}

function mapDegreeLevel(code: number | null): DegreeLevel {
  if (code === 4) return "GRADUATE";
  if (code === 3) return "BACHELOR";
  if (code === 2) return "ASSOCIATE";
  return "CERTIFICATE";
}

function mapCampusSetting(locale: number | null): CampusSetting {
  if (locale === 11) return "CITY_LARGE";
  if (locale === 12) return "CITY_MIDSIZE";
  if (locale === 13) return "CITY_SMALL";
  if (locale !== null && locale >= 21 && locale <= 23) return "SUBURB";
  if (locale !== null && locale >= 31 && locale <= 33) return "TOWN";
  if (locale !== null && locale >= 41 && locale <= 43) return "RURAL";
  return "UNKNOWN";
}

function mapCampusSize(
  undergrad: number | null
): "Small" | "Medium" | "Large" | "Very Large" | "Unknown" {
  if (undergrad === null || undergrad <= 0) return "Unknown";
  if (undergrad < 3000) return "Small";
  if (undergrad < 10000) return "Medium";
  if (undergrad < 25000) return "Large";
  return "Very Large";
}

function classifyInstitutionType(
  name: string,
  ownership: OwnershipType,
  level: number | null,
  predominant: DegreeLevel,
  highest: DegreeLevel
): InstitutionType {
  const lower = name.toLowerCase();
  if (
    lower.includes("technical college") ||
    lower.includes("institute of technology") && predominant !== "BACHELOR" ||
    lower.includes("career") ||
    lower.includes("trade") ||
    lower.includes("welding") ||
    lower.includes("aviation") ||
    lower.includes("beauty") ||
    lower.includes("cosmetology") ||
    lower.includes("barber") ||
    lower.includes("culinary")
  ) {
    return ownership === "PRIVATE_FOR_PROFIT"
      ? "TECHNICAL_COLLEGE"
      : "TECHNICAL_COLLEGE";
  }

  if (ownership === "PUBLIC") {
    if (
      level === 1 ||
      predominant === "BACHELOR" ||
      predominant === "GRADUATE" ||
      highest === "GRADUATE"
    ) {
      if (
        lower.includes("community college") ||
        lower.includes("junior college") ||
        (lower.endsWith(" college") && predominant === "ASSOCIATE" && !lower.includes("university"))
      ) {
        return "COMMUNITY_COLLEGE";
      }
      return "PUBLIC_UNIVERSITY";
    }
    if (lower.includes("technical")) return "TECHNICAL_COLLEGE";
    return "COMMUNITY_COLLEGE";
  }

  if (ownership === "PRIVATE_NONPROFIT") {
    if (
      level === 1 ||
      predominant === "BACHELOR" ||
      predominant === "GRADUATE" ||
      highest === "BACHELOR" ||
      highest === "GRADUATE"
    ) {
      return "PRIVATE_NONPROFIT_UNIVERSITY";
    }
    return "TECHNICAL_COLLEGE";
  }

  if (predominant === "CERTIFICATE" || level === 3) {
    return "TECHNICAL_COLLEGE";
  }
  return "PRIVATE_FOR_PROFIT";
}

function toNum(v: unknown): number | null {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  return null;
}

function buildOfficialOverview(
  name: string,
  city: string,
  region: string,
  instType: InstitutionType,
  undergrad: number | null,
  topPrograms: AcademicProgramRecord[]
): string {
  const typeLabel =
    instType === "PUBLIC_UNIVERSITY"
      ? "public four-year university"
      : instType === "PRIVATE_NONPROFIT_UNIVERSITY"
        ? "private nonprofit university"
        : instType === "COMMUNITY_COLLEGE"
          ? "public community college"
          : instType === "TECHNICAL_COLLEGE"
            ? "technical and career institution"
            : "private career-focused institution";
  const sizePart =
    undergrad !== null
      ? ` serving approximately ${undergrad.toLocaleString("en-US")} undergraduate students`
      : "";
  const progPart =
    topPrograms.length > 0
      ? ` Leading IPEDS-reported degree areas include ${topPrograms
          .slice(0, 3)
          .map((p) => p.category)
          .join(", ")}.`
      : "";
  return `${name} is a ${typeLabel} located in ${city}, Texas (${region})${sizePart}.${progPart} All institutional figures are sourced from U.S. Department of Education College Scorecard and IPEDS disclosures.`;
}

function normalizeSchoolRecord(
  raw: Record<string, unknown>,
  refreshedAt: string,
  usedSlugs: Set<string>
): UniversityRecord | null {
  const unitId = toNum(raw["id"]);
  const name = typeof raw["school.name"] === "string" ? raw["school.name"].trim() : "";
  const city = typeof raw["school.city"] === "string" ? raw["school.city"].trim() : "";
  if (!unitId || !name || !city) return null;

  const ownership = mapOwnership(toNum(raw["school.ownership"]));
  const predominantDeg = mapDegreeLevel(toNum(raw["school.degrees_awarded.predominant"]));
  const highestDegree = mapDegreeLevel(toNum(raw["school.degrees_awarded.highest"]));
  const level = toNum(raw["school.institutional_characteristics.level"]);
  const institutionType = classifyInstitutionType(
    name,
    ownership,
    level,
    predominantDeg,
    highestDegree
  );

  // Focus on degree-granting universities, community colleges, and major technical colleges
  // Exclude tiny unranked cosmetology/barber schools with < 100 students and no degree offerings
  const undergradEnrollment = toNum(raw["latest.student.size"]);
  const gradEnrollment = toNum(raw["latest.student.grad_students"]);
  const totalEnrollment =
    undergradEnrollment !== null || gradEnrollment !== null
      ? (undergradEnrollment ?? 0) + (gradEnrollment ?? 0)
      : null;

  const isCosmetologyOnly =
    /beauty|cosmetology|barber|salon|esthetics|massage|hair design|paul mitchell|aveda|ogles|tint school/i.test(
      name
    );
  if (isCosmetologyOnly) return null;
  if (
    predominantDeg === "CERTIFICATE" &&
    highestDegree === "CERTIFICATE" &&
    ownership === "PRIVATE_FOR_PROFIT" &&
    (undergradEnrollment === null || undergradEnrollment < 250)
  ) {
    return null;
  }

  let baseSlug = slugify(name);
  if (usedSlugs.has(baseSlug)) {
    baseSlug = `${baseSlug}-${slugify(city)}`;
  }
  if (usedSlugs.has(baseSlug)) {
    baseSlug = `${baseSlug}-${unitId}`;
  }
  usedSlugs.add(baseSlug);

  const lat = toNum(raw["location.lat"]);
  const lon = toNum(raw["location.lon"]);
  const region = classifyTexasRegion(city, lat, lon);
  const websiteUrl = normalizeUrl(raw["school.school_url"] as string | null);
  const netPriceCalcUrl = normalizeUrl(raw["school.price_calculator_url"] as string | null);
  const scorecardSchoolUrl = `https://collegescorecard.ed.gov/school/?${unitId}`;

  const isPublic = ownership === "PUBLIC";
  const netPrefix = isPublic
    ? "latest.cost.net_price.public.by_income_level"
    : "latest.cost.net_price.private.by_income_level";

  const tuitionInState = toNum(raw["latest.cost.tuition.in_state"]);
  const tuitionOutOfState = toNum(raw["latest.cost.tuition.out_of_state"]);
  const roomOn = toNum(raw["latest.cost.roomboard.oncampus"]);
  const books = toNum(raw["latest.cost.booksupply"]);
  const otherOn = toNum(raw["latest.cost.otherexpense.oncampus"]);
  const officialAttendance = toNum(raw["latest.cost.attendance.academic_year"]);

  const totalCostInStateOnCampus =
    officialAttendance ??
    (tuitionInState !== null && roomOn !== null
      ? tuitionInState + roomOn + (books ?? 0) + (otherOn ?? 0)
      : null);

  const totalCostOutOfStateOnCampus =
    tuitionOutOfState !== null && totalCostInStateOnCampus !== null && tuitionInState !== null
      ? Math.max(totalCostInStateOnCampus + (tuitionOutOfState - tuitionInState), tuitionOutOfState)
      : tuitionOutOfState !== null && roomOn !== null
        ? tuitionOutOfState + roomOn + (books ?? 0) + (otherOn ?? 0)
        : null;

  const programs: AcademicProgramRecord[] = [];
  for (const pf of PROGRAM_FIELDS) {
    const share = toNum(raw[`latest.academics.program_percentage.${pf.apiKey}`]);
    if (share !== null && share > 0.005) {
      programs.push({
        cipCode: pf.cipCode,
        programName: pf.programName,
        category: pf.category,
        degreeLevel:
          highestDegree === "GRADUATE" || predominantDeg === "BACHELOR"
            ? "Bachelor's"
            : predominantDeg === "ASSOCIATE"
              ? "Associate"
              : "Certificate",
        shareOfDegrees: Number(share.toFixed(4)),
        reportingYear: REPORTING_YEAR,
        sourceUrl: scorecardSchoolUrl,
      });
    }
  }
  programs.sort((a, b) => (b.shareOfDegrees ?? 0) - (a.shareOfDegrees ?? 0));

  const gradRate6Yr =
    toNum(raw["latest.completion.completion_rate_4yr_150nt"]) ??
    toNum(raw["latest.completion.rate_suppressed.overall"]) ??
    toNum(raw["latest.completion.completion_rate_less_than_4yr_150nt"]);

  const retentionRate =
    toNum(raw["latest.student.retention_rate.four_year.full_time"]) ??
    toNum(raw["latest.student.retention_rate.lt_four_year.full_time"]);

  const acceptanceRate = toNum(raw["latest.admissions.admission_rate.overall"]);
  const openAdmissions =
    institutionType === "COMMUNITY_COLLEGE" || acceptanceRate === 1
      ? true
      : acceptanceRate !== null
        ? false
        : null;

  const satAverage = toNum(raw["latest.admissions.sat_scores.average.overall"]);
  const actMidpoint = toNum(raw["latest.admissions.act_scores.midpoint.cumulative"]);
  const testPolicy = openAdmissions
    ? "Open Admissions"
    : satAverage !== null || actMidpoint !== null
      ? "Test-Optional / Standardized Scores Reported (verify on admissions site)"
      : "Not available";

  const housingAvailable = roomOn !== null ? true : null;

  return {
    id: `tx-${unitId}`,
    unitId,
    opeId: (raw["ope8_id"] as string | null) ?? (raw["ope6_id"] as string | null) ?? null,
    slug: baseSlug,
    name,
    alias: typeof raw["school.alias"] === "string" && raw["school.alias"].trim()
      ? raw["school.alias"].trim()
      : null,
    city,
    state: "TX",
    zip: typeof raw["school.zip"] === "string" ? raw["school.zip"].slice(0, 5) : null,
    region,
    latitude: lat,
    longitude: lon,
    institutionType,
    ownership,
    highestDegree,
    predominantDeg,
    campusSetting: mapCampusSetting(toNum(raw["school.locale"])),
    campusSize: mapCampusSize(undergradEnrollment),
    websiteUrl,
    admissionsUrl: websiteUrl,
    financialAidUrl: websiteUrl,
    netPriceCalcUrl,
    housingAvailable,
    openAdmissions,
    testPolicy,
    applicationDeadline: null, // Explicitly null unless verified from official admissions calendar
    isFeatured: FEATURED_UNIT_IDS.has(unitId),
    overview: buildOfficialOverview(
      name,
      city,
      region,
      institutionType,
      undergradEnrollment,
      programs
    ),
    dataSourceCode: "COLLEGE_SCORECARD_IPEDS",
    dataSourceName: "U.S. Dept. of Education College Scorecard / NCES IPEDS",
    sourceUrl: scorecardSchoolUrl,
    reportingYear: REPORTING_YEAR,
    refreshedAt,
    metrics: {
      acceptanceRate,
      satReading25: toNum(raw["latest.admissions.sat_scores.25th_percentile.critical_reading"]),
      satReading75: toNum(raw["latest.admissions.sat_scores.75th_percentile.critical_reading"]),
      satMath25: toNum(raw["latest.admissions.sat_scores.25th_percentile.math"]),
      satMath75: toNum(raw["latest.admissions.sat_scores.75th_percentile.math"]),
      satAverage,
      actComposite25: toNum(raw["latest.admissions.act_scores.25th_percentile.cumulative"]),
      actComposite75: toNum(raw["latest.admissions.act_scores.75th_percentile.cumulative"]),
      actMidpoint,
      graduationRate6Yr: gradRate6Yr,
      graduationRate4Yr: toNum(raw["latest.completion.rate_suppressed.four_year"]),
      retentionRate,
      studentFacultyRatio: toNum(raw["latest.student.demographics.student_faculty_ratio"]),
      totalEnrollment,
      undergradEnrollment,
      gradEnrollment,
      percentPell: toNum(raw["latest.aid.pell_grant_rate"]),
      percentFederalLoan: toNum(raw["latest.aid.federal_loan_rate"]),
      medianEarnings6Yr: toNum(raw["latest.earnings.6_yrs_after_entry.median"]),
      medianEarnings10Yr: toNum(raw["latest.earnings.10_yrs_after_entry.median"]),
      medianDebt: toNum(raw["latest.aid.median_debt.completers.overall"]),
      repaymentRate3Yr: toNum(raw["latest.repayment.3_yr_repayment.overall"]),
      reportingYear: REPORTING_YEAR,
      sourceUrl: scorecardSchoolUrl,
      refreshedAt,
    },
    costs: {
      tuitionInState,
      tuitionOutOfState,
      booksAndSupplies: books,
      roomAndBoardOnCampus: roomOn,
      roomAndBoardOffCampus: toNum(raw["latest.cost.roomboard.offcampus"]),
      otherExpensesOnCampus: otherOn,
      totalCostInStateOnCampus,
      totalCostOutOfStateOnCampus,
      avgNetPriceOverall: toNum(raw["latest.cost.avg_net_price.overall"]),
      avgNetPrice0To30k: toNum(raw[`${netPrefix}.0-30000`]),
      avgNetPrice30To48k: toNum(raw[`${netPrefix}.30001-48000`]),
      avgNetPrice48To75k: toNum(raw[`${netPrefix}.48001-75000`]),
      avgNetPrice75To110k: toNum(raw[`${netPrefix}.75001-110000`]),
      avgNetPrice110kPlus: toNum(raw[`${netPrefix}.110001-plus`]),
      percentReceivingAid: toNum(raw["latest.aid.pell_grant_rate"]),
      reportingYear: REPORTING_YEAR,
      sourceUrl: scorecardSchoolUrl,
      refreshedAt,
    },
    programs,
  };
}

async function fetchAllTexasInstitutions(): Promise<UniversityRecord[]> {
  const apiKey = process.env.COLLEGE_SCORECARD_API_KEY || "DEMO_KEY";
  const fieldsParam = CORE_FIELDS.join(",");
  const perPage = 100;
  let page = 0;
  let total = Infinity;
  const rawRecords: Record<string, unknown>[] = [];

  console.log("Fetching authoritative Texas institutions from U.S. Dept. of Education College Scorecard API...");

  while (page * perPage < total) {
    const url = `${API_BASE}?school.state=TX&school.operating=1&per_page=${perPage}&page=${page}&fields=${encodeURIComponent(fieldsParam)}&api_key=${encodeURIComponent(apiKey)}`;
    const response = await fetch(url);
    if (!response.ok) {
      const text = await response.text();
      throw new Error(`College Scorecard API error (${response.status}): ${text.slice(0, 300)}`);
    }
    const payload = (await response.json()) as {
      metadata: { total: number; page: number; per_page: number };
      results: Record<string, unknown>[];
    };
    total = payload.metadata.total;
    rawRecords.push(...payload.results);
    console.log(`  Page ${page + 1}: fetched ${payload.results.length} records (${rawRecords.length}/${total})`);
    page += 1;
    if (payload.results.length === 0) break;
  }

  // Deduplicate by IPEDS UNITID
  const deduped = new Map<number, Record<string, unknown>>();
  for (const r of rawRecords) {
    const unitId = toNum(r["id"]);
    if (unitId && !deduped.has(unitId)) {
      deduped.set(unitId, r);
    }
  }

  const refreshedAt = new Date().toISOString();
  const usedSlugs = new Set<string>();
  const normalized: UniversityRecord[] = [];

  for (const raw of deduped.values()) {
    const rec = normalizeSchoolRecord(raw, refreshedAt, usedSlugs);
    if (rec) normalized.push(rec);
  }

  // Sort: featured first, then public/private 4-year by enrollment, then community & technical
  normalized.sort((a, b) => {
    if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
    return (b.metrics.undergradEnrollment ?? 0) - (a.metrics.undergradEnrollment ?? 0);
  });

  return normalized;
}

async function main() {
  const universities = await fetchAllTexasInstitutions();
  const outDir = path.resolve(process.cwd(), "data");
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  const outPath = path.join(outDir, "texas-universities.verified.json");
  const manifest = {
    source: {
      code: "COLLEGE_SCORECARD_IPEDS",
      name: "U.S. Department of Education College Scorecard / NCES IPEDS",
      publisher: "U.S. Department of Education",
      baseUrl: SOURCE_URL,
      ipedsUrl: "https://nces.ed.gov/ipeds/",
      thecbUrl: "https://www.highered.texas.gov/",
      reportingYear: REPORTING_YEAR,
      refreshedAt: new Date().toISOString(),
      totalInstitutions: universities.length,
    },
    universities,
  };

  fs.writeFileSync(outPath, JSON.stringify(manifest, null, 2), "utf-8");
  console.log(`Saved ${universities.length} verified Texas institutions to ${outPath}`);

  const byType = universities.reduce<Record<string, number>>((acc, u) => {
    acc[u.institutionType] = (acc[u.institutionType] ?? 0) + 1;
    return acc;
  }, {});
  console.log("Classification breakdown:", byType);
}

main().catch((err) => {
  console.error("Ingestion failed:", err);
  process.exit(1);
});
