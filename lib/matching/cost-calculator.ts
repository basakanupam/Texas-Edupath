import type { UniversityRecord } from "../types";

export interface CostCalculatorInput {
  residency: "in_state" | "out_of_state";
  housing: "on_campus" | "off_campus" | "with_family";
  incomeBracket:
    | "0_30k"
    | "30_48k"
    | "48_75k"
    | "75_110k"
    | "110k_plus";
  annualScholarships: number;
  annualGrantsOverride: number | null;
  workStudyAnnual: number;
  yearsOfStudy: number;
}

export interface CostScenarioResult {
  stickerTuitionAndFees: number | null;
  housingAndMeals: number | null;
  booksAndSupplies: number | null;
  otherExpenses: number | null;
  stickerTotalAnnualCOA: number | null;
  ipedsAvgNetPriceForBracket: number | null;
  estimatedAidAndGrants: number;
  estimatedAnnualOutOfPocket: number | null;
  estimatedMultiYearTotal: number | null;
  missingComponents: string[];
  disclaimer: string;
}

export function calculateCostScenario(
  university: UniversityRecord,
  input: CostCalculatorInput
): CostScenarioResult {
  const c = university.costs;
  const missingComponents: string[] = [];

  const stickerTuitionAndFees =
    input.residency === "in_state"
      ? c.tuitionInState
      : c.tuitionOutOfState ?? c.tuitionInState;

  if (stickerTuitionAndFees === null) {
    missingComponents.push("Official tuition & fees");
  }

  let housingAndMeals: number | null = null;
  if (input.housing === "with_family") {
    housingAndMeals = 0;
  } else if (input.housing === "on_campus") {
    housingAndMeals = c.roomAndBoardOnCampus;
    if (housingAndMeals === null) {
      missingComponents.push("On-campus room & board");
    }
  } else {
    housingAndMeals = c.roomAndBoardOffCampus ?? c.roomAndBoardOnCampus;
    if (housingAndMeals === null) {
      missingComponents.push("Off-campus housing estimate");
    }
  }

  const booksAndSupplies = c.booksAndSupplies;
  if (booksAndSupplies === null) {
    missingComponents.push("Books & supplies");
  }

  const otherExpenses = c.otherExpensesOnCampus;

  const stickerTotalAnnualCOA =
    stickerTuitionAndFees !== null
      ? stickerTuitionAndFees +
        (housingAndMeals ?? 0) +
        (booksAndSupplies ?? 0) +
        (otherExpenses ?? 0)
      : null;

  const bracketMap: Record<CostCalculatorInput["incomeBracket"], number | null> = {
    "0_30k": c.avgNetPrice0To30k,
    "30_48k": c.avgNetPrice30To48k,
    "48_75k": c.avgNetPrice48To75k,
    "75_110k": c.avgNetPrice75To110k,
    "110k_plus": c.avgNetPrice110kPlus,
  };

  const ipedsAvgNetPriceForBracket =
    bracketMap[input.incomeBracket] ?? c.avgNetPriceOverall;

  // Compute implied IPEDS average grant aid when available and applicable
  const canUseBracketAid =
    input.residency === "in_state" || university.ownership !== "PUBLIC";

  const impliedGrantFromIpeds =
    canUseBracketAid &&
    stickerTotalAnnualCOA !== null &&
    ipedsAvgNetPriceForBracket !== null
      ? Math.max(0, stickerTotalAnnualCOA - ipedsAvgNetPriceForBracket)
      : 0;

  const grantAid =
    input.annualGrantsOverride !== null
      ? Math.max(0, input.annualGrantsOverride)
      : impliedGrantFromIpeds;

  const scholarships = Math.max(0, input.annualScholarships || 0);
  const workStudy = Math.max(0, input.workStudyAnnual || 0);
  const estimatedAidAndGrants = grantAid + scholarships + workStudy;

  const estimatedAnnualOutOfPocket =
    stickerTotalAnnualCOA !== null
      ? Math.max(0, stickerTotalAnnualCOA - estimatedAidAndGrants)
      : null;

  const years = Math.max(1, Math.min(6, input.yearsOfStudy || 4));
  const estimatedMultiYearTotal =
    estimatedAnnualOutOfPocket !== null
      ? estimatedAnnualOutOfPocket * years
      : null;

  return {
    stickerTuitionAndFees,
    housingAndMeals,
    booksAndSupplies,
    otherExpenses,
    stickerTotalAnnualCOA,
    ipedsAvgNetPriceForBracket,
    estimatedAidAndGrants,
    estimatedAnnualOutOfPocket,
    estimatedMultiYearTotal,
    missingComponents,
    disclaimer:
      "Personalized estimates combine official IPEDS cost disclosures with your entered aid assumptions. Actual financial aid offers come only from each institution's financial aid office and official Net Price Calculator.",
  };
}
