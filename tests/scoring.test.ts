import { describe, expect, it } from "vitest";
import {
  DEFAULT_PRIORITY_WEIGHTS,
  computeUniversityMatch,
  generateMatchRecommendations,
  normalizeWeights,
} from "@/lib/matching/scoring-engine";
import { getAllUniversities } from "@/lib/data/universities";
import type { StudentMatchProfile, UniversityRecord } from "@/lib/types";

const BASE_PROFILE: StudentMatchProfile = {
  gradeLevel: "11th Grade",
  gpa: 3.7,
  gpaScale: 4.0,
  satScore: 1320,
  actScore: null,
  classRankPercentile: 8,
  preferredMajors: ["Computer Science", "Engineering"],
  careerInterests: ["Software & AI Engineering"],
  annualBudget: 25000,
  texasResident: true,
  needsFinancialAid: true,
  familyIncomeBracket: "48_75k",
  preferredCities: ["Austin"],
  preferredRegions: ["Central Texas"],
  studentZip: "78701",
  maxDistanceMiles: 200,
  campusSizes: ["Large", "Very Large"],
  institutionTypes: ["PUBLIC_UNIVERSITY"],
  campusSettings: [],
  housingPreference: "On-Campus",
  weights: { ...DEFAULT_PRIORITY_WEIGHTS },
};

describe("Deterministic Weighted Scoring Engine", () => {
  it("normalizes arbitrary custom weights to sum to 1.0", () => {
    const norm = normalizeWeights({
      programFit: 40,
      affordability: 40,
      academicAlignment: 10,
      outcomes: 10,
      location: 0,
      campusEnvironment: 0,
    });
    const sum = Object.values(norm).reduce((a, b) => a + b, 0);
    expect(sum).toBeCloseTo(1.0, 6);
    expect(norm.programFit).toBeCloseTo(0.4, 6);
    expect(norm.location).toBe(0);
  });

  it("falls back to default weights when all weights are 0", () => {
    const norm = normalizeWeights({
      programFit: 0,
      affordability: 0,
      academicAlignment: 0,
      outcomes: 0,
      location: 0,
      campusEnvironment: 0,
    });
    expect(norm.programFit).toBeCloseTo(0.25, 6);
    expect(norm.affordability).toBeCloseTo(0.25, 6);
    expect(norm.academicAlignment).toBeCloseTo(0.2, 6);
    expect(norm.outcomes).toBeCloseTo(0.15, 6);
    expect(norm.location).toBeCloseTo(0.1, 6);
    expect(norm.campusEnvironment).toBeCloseTo(0.05, 6);
  });

  it("produces deterministic 0-100 scores and explainable factor breakdowns on real Texas data", () => {
    const universities = getAllUniversities();
    expect(universities.length).toBeGreaterThan(50);

    const run1 = generateMatchRecommendations(universities, BASE_PROFILE, 20);
    const run2 = generateMatchRecommendations(universities, BASE_PROFILE, 20);

    expect(run1.all.length).toBeGreaterThan(10);
    expect(run1.all[0].university.slug).toBe(run2.all[0].university.slug);
    expect(run1.all[0].overallScore).toBe(run2.all[0].overallScore);

    for (const rec of run1.all) {
      expect(rec.overallScore).toBeGreaterThanOrEqual(0);
      expect(rec.overallScore).toBeLessThanOrEqual(100);
      expect(rec.factors).toHaveLength(6);
      expect(rec.reasons.length).toBeGreaterThan(0);
    }
  });

  it("handles missing cost, outcome, and program data explicitly without NaN", () => {
    const sparseUniversity: UniversityRecord = {
      id: "tx-999999",
      unitId: 999999,
      opeId: null,
      slug: "sparse-test-college",
      name: "Sparse Data Test College",
      alias: null,
      city: "Austin",
      state: "TX",
      zip: "78701",
      region: "Central Texas",
      latitude: 30.267,
      longitude: -97.743,
      institutionType: "PUBLIC_UNIVERSITY",
      ownership: "PUBLIC",
      highestDegree: "BACHELOR",
      predominantDeg: "BACHELOR",
      campusSetting: "CITY_LARGE",
      campusSize: "Unknown",
      websiteUrl: null,
      admissionsUrl: null,
      financialAidUrl: null,
      netPriceCalcUrl: null,
      housingAvailable: null,
      openAdmissions: null,
      testPolicy: null,
      applicationDeadline: null,
      isFeatured: false,
      overview: null,
      dataSourceCode: "TEST",
      dataSourceName: "Test Source",
      sourceUrl: "https://collegescorecard.ed.gov/data/",
      reportingYear: "Test",
      refreshedAt: new Date().toISOString(),
      metrics: {
        acceptanceRate: null,
        satReading25: null,
        satReading75: null,
        satMath25: null,
        satMath75: null,
        satAverage: null,
        actComposite25: null,
        actComposite75: null,
        actMidpoint: null,
        graduationRate6Yr: null,
        graduationRate4Yr: null,
        retentionRate: null,
        studentFacultyRatio: null,
        totalEnrollment: null,
        undergradEnrollment: null,
        gradEnrollment: null,
        percentPell: null,
        percentFederalLoan: null,
        medianEarnings6Yr: null,
        medianEarnings10Yr: null,
        medianDebt: null,
        repaymentRate3Yr: null,
        reportingYear: "Test",
        sourceUrl: "https://collegescorecard.ed.gov/data/",
        refreshedAt: new Date().toISOString(),
      },
      costs: {
        tuitionInState: null,
        tuitionOutOfState: null,
        booksAndSupplies: null,
        roomAndBoardOnCampus: null,
        roomAndBoardOffCampus: null,
        otherExpensesOnCampus: null,
        totalCostInStateOnCampus: null,
        totalCostOutOfStateOnCampus: null,
        avgNetPriceOverall: null,
        avgNetPrice0To30k: null,
        avgNetPrice30To48k: null,
        avgNetPrice48To75k: null,
        avgNetPrice75To110k: null,
        avgNetPrice110kPlus: null,
        percentReceivingAid: null,
        reportingYear: "Test",
        sourceUrl: "https://collegescorecard.ed.gov/data/",
        refreshedAt: new Date().toISOString(),
      },
      programs: [],
    };

    const result = computeUniversityMatch(sparseUniversity, BASE_PROFILE);
    expect(Number.isNaN(result.overallScore)).toBe(false);
    expect(result.missingDataNotes.length).toBeGreaterThanOrEqual(2);
    expect(result.estimatedAnnualCost).toBeNull();
  });
});
