import { describe, expect, it } from "vitest";
import { calculateCostScenario } from "@/lib/matching/cost-calculator";
import { getAllUniversities } from "@/lib/data/universities";

describe("Cost-of-Attendance & Financial Aid Scenario Calculator", () => {
  it("distinguishes sticker tuition, total COA, IPEDS net price, and personalized estimate", () => {
    const all = getAllUniversities();
    const publicUni = all.find(
      (u) =>
        u.institutionType === "PUBLIC_UNIVERSITY" &&
        u.costs.tuitionInState !== null &&
        u.costs.tuitionOutOfState !== null &&
        u.costs.roomAndBoardOnCampus !== null &&
        u.costs.avgNetPrice48To75k !== null
    );
    expect(publicUni).toBeDefined();

    const inStateOnCampus = calculateCostScenario(publicUni!, {
      residency: "in_state",
      housing: "on_campus",
      incomeBracket: "48_75k",
      annualScholarships: 2000,
      annualGrantsOverride: null,
      workStudyAnnual: 1500,
      yearsOfStudy: 4,
    });

    const outOfStateOnCampus = calculateCostScenario(publicUni!, {
      residency: "out_of_state",
      housing: "on_campus",
      incomeBracket: "48_75k",
      annualScholarships: 0,
      annualGrantsOverride: null,
      workStudyAnnual: 0,
      yearsOfStudy: 4,
    });

    const commuterWithFamily = calculateCostScenario(publicUni!, {
      residency: "in_state",
      housing: "with_family",
      incomeBracket: "48_75k",
      annualScholarships: 2000,
      annualGrantsOverride: null,
      workStudyAnnual: 1500,
      yearsOfStudy: 4,
    });

    expect(inStateOnCampus.stickerTotalAnnualCOA).toBeGreaterThan(
      inStateOnCampus.stickerTuitionAndFees!
    );
    expect(outOfStateOnCampus.stickerTuitionAndFees!).toBeGreaterThanOrEqual(
      inStateOnCampus.stickerTuitionAndFees!
    );
    expect(commuterWithFamily.housingAndMeals).toBe(0);
    expect(commuterWithFamily.stickerTotalAnnualCOA!).toBeLessThan(
      inStateOnCampus.stickerTotalAnnualCOA!
    );
    expect(inStateOnCampus.estimatedMultiYearTotal).toBe(
      inStateOnCampus.estimatedAnnualOutOfPocket! * 4
    );
  });

  it("never produces negative out-of-pocket costs when scholarships exceed COA", () => {
    const all = getAllUniversities();
    const uni = all.find((u) => u.costs.tuitionInState !== null)!;

    const fullRide = calculateCostScenario(uni, {
      residency: "in_state",
      housing: "on_campus",
      incomeBracket: "0_30k",
      annualScholarships: 120000,
      annualGrantsOverride: null,
      workStudyAnnual: 3000,
      yearsOfStudy: 4,
    });

    expect(fullRide.estimatedAnnualOutOfPocket).toBe(0);
    expect(fullRide.estimatedMultiYearTotal).toBe(0);
  });
});
