export type InstitutionType =
  | "PUBLIC_UNIVERSITY"
  | "PRIVATE_NONPROFIT_UNIVERSITY"
  | "COMMUNITY_COLLEGE"
  | "TECHNICAL_COLLEGE"
  | "PRIVATE_FOR_PROFIT";

export type OwnershipType = "PUBLIC" | "PRIVATE_NONPROFIT" | "PRIVATE_FOR_PROFIT";

export type DegreeLevel = "CERTIFICATE" | "ASSOCIATE" | "BACHELOR" | "GRADUATE";

export type CampusSetting =
  | "CITY_LARGE"
  | "CITY_MIDSIZE"
  | "CITY_SMALL"
  | "SUBURB"
  | "TOWN"
  | "RURAL"
  | "UNKNOWN";

export type TexasRegion =
  | "Central Texas"
  | "Dallas-Fort Worth"
  | "Greater Houston"
  | "San Antonio & South Central"
  | "West Texas"
  | "East Texas"
  | "Rio Grande Valley & South Texas"
  | "Texas Panhandle"
  | "Gulf Coast";

export interface AcademicProgramRecord {
  cipCode: string;
  programName: string;
  category: string;
  degreeLevel: string;
  shareOfDegrees: number | null;
  reportingYear: string;
  sourceUrl: string;
}

export interface UniversityMetricsRecord {
  acceptanceRate: number | null;
  satReading25: number | null;
  satReading75: number | null;
  satMath25: number | null;
  satMath75: number | null;
  satAverage: number | null;
  actComposite25: number | null;
  actComposite75: number | null;
  actMidpoint: number | null;
  graduationRate6Yr: number | null;
  graduationRate4Yr: number | null;
  retentionRate: number | null;
  studentFacultyRatio: number | null;
  totalEnrollment: number | null;
  undergradEnrollment: number | null;
  gradEnrollment: number | null;
  percentPell: number | null;
  percentFederalLoan: number | null;
  medianEarnings6Yr: number | null;
  medianEarnings10Yr: number | null;
  medianDebt: number | null;
  repaymentRate3Yr: number | null;
  reportingYear: string;
  sourceUrl: string;
  refreshedAt: string;
}

export interface UniversityCostsRecord {
  tuitionInState: number | null;
  tuitionOutOfState: number | null;
  booksAndSupplies: number | null;
  roomAndBoardOnCampus: number | null;
  roomAndBoardOffCampus: number | null;
  otherExpensesOnCampus: number | null;
  totalCostInStateOnCampus: number | null;
  totalCostOutOfStateOnCampus: number | null;
  avgNetPriceOverall: number | null;
  avgNetPrice0To30k: number | null;
  avgNetPrice30To48k: number | null;
  avgNetPrice48To75k: number | null;
  avgNetPrice75To110k: number | null;
  avgNetPrice110kPlus: number | null;
  percentReceivingAid: number | null;
  reportingYear: string;
  sourceUrl: string;
  refreshedAt: string;
}

export interface UniversityRecord {
  id: string;
  unitId: number;
  opeId: string | null;
  slug: string;
  name: string;
  alias: string | null;
  city: string;
  state: string;
  zip: string | null;
  region: TexasRegion;
  latitude: number | null;
  longitude: number | null;
  institutionType: InstitutionType;
  ownership: OwnershipType;
  highestDegree: DegreeLevel;
  predominantDeg: DegreeLevel;
  campusSetting: CampusSetting;
  campusSize: "Small" | "Medium" | "Large" | "Very Large" | "Unknown";
  websiteUrl: string | null;
  admissionsUrl: string | null;
  financialAidUrl: string | null;
  netPriceCalcUrl: string | null;
  housingAvailable: boolean | null;
  openAdmissions: boolean | null;
  testPolicy: string | null;
  applicationDeadline: string | null;
  isFeatured: boolean;
  overview: string | null;
  dataSourceCode: string;
  dataSourceName: string;
  sourceUrl: string;
  reportingYear: string;
  refreshedAt: string;
  metrics: UniversityMetricsRecord;
  costs: UniversityCostsRecord;
  programs: AcademicProgramRecord[];
}

export interface PriorityWeights {
  programFit: number; // default 25
  affordability: number; // default 25
  academicAlignment: number; // default 20
  outcomes: number; // default 15
  location: number; // default 10
  campusEnvironment: number; // default 5
}

export interface StudentMatchProfile {
  gradeLevel: string;
  gpa: number | null;
  gpaScale: number;
  satScore: number | null;
  actScore: number | null;
  classRankPercentile: number | null; // e.g. 8 => Top 8%
  preferredMajors: string[];
  careerInterests: string[];
  annualBudget: number | null;
  texasResident: boolean;
  needsFinancialAid: boolean;
  familyIncomeBracket:
    | "0_30k"
    | "30_48k"
    | "48_75k"
    | "75_110k"
    | "110k_plus"
    | "unspecified";
  preferredCities: string[];
  preferredRegions: string[];
  studentZip: string;
  maxDistanceMiles: number | null;
  campusSizes: string[];
  institutionTypes: InstitutionType[];
  campusSettings: CampusSetting[];
  housingPreference: "On-Campus" | "Off-Campus" | "Commuter" | "Flexible";
  weights: PriorityWeights;
}

export type RecommendationCategory =
  | "BEST_MATCH"
  | "BEST_VALUE"
  | "ACADEMIC_ASPIRATION"
  | "ADDITIONAL_OPTION";

export interface FactorScoreDetail {
  key: keyof PriorityWeights;
  label: string;
  rawScore: number; // 0-100
  weightNormalized: number; // 0-1
  weightedPoints: number;
  dataAvailable: boolean;
  explanation: string;
}

export interface MatchRecommendation {
  university: UniversityRecord;
  overallScore: number; // 0-100 deterministic fit score (NOT admission probability)
  category: RecommendationCategory;
  factors: FactorScoreDetail[];
  reasons: string[];
  tradeoffs: string[];
  missingDataNotes: string[];
  estimatedAnnualCost: number | null;
  costEstimateLabel: string;
  distanceMiles: number | null;
  dataCompletenessPercent: number;
}

export interface ScholarshipRecord {
  id: string;
  slug: string;
  name: string;
  provider: string;
  universitySlug: string | null;
  universityName: string | null;
  amountMin: number | null;
  amountMax: number | null;
  amountDisplay: string;
  deadline: string;
  deadlineMonth: number | null;
  eligibilitySummary: string;
  residencyRequired: string;
  financialNeedBased: boolean;
  meritBased: boolean;
  minGpa: number | null;
  eligibleMajors: string[];
  officialUrl: string;
  verifiedAt: string;
  reportingYear: string;
  sourceName: string;
}

export type ApplicationStatus =
  | "RESEARCHING"
  | "PLANNING"
  | "IN_PROGRESS"
  | "SUBMITTED"
  | "ACCEPTED"
  | "WAITLISTED"
  | "DEFERRED"
  | "DECIDED";

export interface ApplicationChecklistItem {
  id: string;
  label: string;
  completed: boolean;
}

export interface StudentApplicationRecord {
  id: string;
  universitySlug: string;
  universityName: string;
  status: ApplicationStatus;
  deadlineDate: string | null;
  deadlineType: string;
  notes: string;
  checklist: ApplicationChecklistItem[];
  updatedAt: string;
}

export interface UniversityFilterParams {
  q?: string;
  institutionTypes?: InstitutionType[];
  ownership?: OwnershipType[];
  regions?: string[];
  cities?: string[];
  campusSettings?: CampusSetting[];
  campusSizes?: string[];
  majors?: string[];
  degreeLevels?: DegreeLevel[];
  residency?: "in_state" | "out_of_state";
  maxTuition?: number | null;
  maxNetPrice?: number | null;
  minAcceptanceRate?: number | null;
  maxAcceptanceRate?: number | null;
  minGraduationRate?: number | null;
  maxStudentFacultyRatio?: number | null;
  housingOnly?: boolean;
  openAdmissionsOnly?: boolean;
  zip?: string;
  maxDistanceMiles?: number | null;
  sortBy?:
    | "featured"
    | "name_asc"
    | "tuition_asc"
    | "tuition_desc"
    | "net_price_asc"
    | "acceptance_asc"
    | "acceptance_desc"
    | "graduation_desc"
    | "earnings_desc"
    | "enrollment_desc";
  page?: number;
  pageSize?: number;
}
