import fs from "fs";
import path from "path";
import { PrismaClient } from "@prisma/client";
import type { UniversityRecord } from "../../lib/types";
import { VERIFIED_TEXAS_SCHOLARSHIPS } from "../../lib/data/scholarships-verified";

/**
 * Seeds PostgreSQL database via Prisma using the verified College Scorecard / IPEDS
 * JSON snapshot produced by `npm run data:ingest` and verified Texas scholarship records.
 */

const prisma = new PrismaClient();

async function main() {
  const dataPath = path.resolve(
    process.cwd(),
    "data/texas-universities.verified.json"
  );
  if (!fs.existsSync(dataPath)) {
    throw new Error(
      `Verified dataset not found at ${dataPath}. Run 'npm run data:ingest' first.`
    );
  }

  const parsed = JSON.parse(fs.readFileSync(dataPath, "utf-8")) as {
    source: {
      code: string;
      name: string;
      publisher: string;
      baseUrl: string;
      reportingYear: string;
      refreshedAt: string;
    };
    universities: UniversityRecord[];
  };

  const dataSource = await prisma.dataSource.upsert({
    where: { code: parsed.source.code },
    update: {
      name: parsed.source.name,
      publisher: parsed.source.publisher,
      baseUrl: parsed.source.baseUrl,
      documentationUrl: "https://collegescorecard.ed.gov/data/documentation/",
      reportingYear: parsed.source.reportingYear,
      lastSyncedAt: new Date(parsed.source.refreshedAt),
    },
    create: {
      code: parsed.source.code,
      name: parsed.source.name,
      publisher: parsed.source.publisher,
      baseUrl: parsed.source.baseUrl,
      documentationUrl: "https://collegescorecard.ed.gov/data/documentation/",
      reportingYear: parsed.source.reportingYear,
      lastSyncedAt: new Date(parsed.source.refreshedAt),
      notes: "Official IPEDS UNITID-deduplicated Texas higher education dataset.",
    },
  });

  const thecbSource = await prisma.dataSource.upsert({
    where: { code: "THECB_OFFICIAL" },
    update: {
      lastSyncedAt: new Date(),
    },
    create: {
      code: "THECB_OFFICIAL",
      name: "Texas Higher Education Coordinating Board (THECB) & Official Institutional Financial Aid",
      publisher: "Texas Higher Education Coordinating Board",
      baseUrl: "https://www.highered.texas.gov/",
      documentationUrl: "https://www.highered.texas.gov/student-financial-aid-programs/",
      reportingYear: "2025-26 Academic Year",
      notes: "Verified Texas state grants, scholarships, and institutional aid programs.",
    },
  });

  console.log(`Seeding ${parsed.universities.length} verified Texas institutions...`);
  const slugToId = new Map<string, string>();

  for (const u of parsed.universities) {
    const dbUni = await prisma.university.upsert({
      where: { unitId: u.unitId },
      update: {
        opeId: u.opeId,
        slug: u.slug,
        name: u.name,
        alias: u.alias,
        city: u.city,
        state: u.state,
        zip: u.zip,
        region: u.region,
        latitude: u.latitude,
        longitude: u.longitude,
        institutionType: u.institutionType,
        ownership: u.ownership,
        highestDegree: u.highestDegree,
        predominantDeg: u.predominantDeg,
        campusSetting: u.campusSetting,
        campusSize: u.campusSize,
        websiteUrl: u.websiteUrl,
        admissionsUrl: u.admissionsUrl,
        financialAidUrl: u.financialAidUrl,
        netPriceCalcUrl: u.netPriceCalcUrl,
        housingAvailable: u.housingAvailable,
        openAdmissions: u.openAdmissions,
        testPolicy: u.testPolicy,
        applicationDeadline: u.applicationDeadline,
        isFeatured: u.isFeatured,
        overview: u.overview,
        dataSourceId: dataSource.id,
        reportingYear: u.reportingYear,
        refreshedAt: new Date(u.refreshedAt),
      },
      create: {
        unitId: u.unitId,
        opeId: u.opeId,
        slug: u.slug,
        name: u.name,
        alias: u.alias,
        city: u.city,
        state: u.state,
        zip: u.zip,
        region: u.region,
        latitude: u.latitude,
        longitude: u.longitude,
        institutionType: u.institutionType,
        ownership: u.ownership,
        highestDegree: u.highestDegree,
        predominantDeg: u.predominantDeg,
        campusSetting: u.campusSetting,
        campusSize: u.campusSize,
        websiteUrl: u.websiteUrl,
        admissionsUrl: u.admissionsUrl,
        financialAidUrl: u.financialAidUrl,
        netPriceCalcUrl: u.netPriceCalcUrl,
        housingAvailable: u.housingAvailable,
        openAdmissions: u.openAdmissions,
        testPolicy: u.testPolicy,
        applicationDeadline: u.applicationDeadline,
        isFeatured: u.isFeatured,
        overview: u.overview,
        dataSourceId: dataSource.id,
        reportingYear: u.reportingYear,
        refreshedAt: new Date(u.refreshedAt),
      },
    });

    slugToId.set(u.slug, dbUni.id);

    await prisma.universityMetrics.upsert({
      where: { universityId: dbUni.id },
      update: {
        acceptanceRate: u.metrics.acceptanceRate,
        satReading25: u.metrics.satReading25,
        satReading75: u.metrics.satReading75,
        satMath25: u.metrics.satMath25,
        satMath75: u.metrics.satMath75,
        satAverage: u.metrics.satAverage,
        actComposite25: u.metrics.actComposite25,
        actComposite75: u.metrics.actComposite75,
        actMidpoint: u.metrics.actMidpoint,
        graduationRate6Yr: u.metrics.graduationRate6Yr,
        graduationRate4Yr: u.metrics.graduationRate4Yr,
        retentionRate: u.metrics.retentionRate,
        studentFacultyRatio: u.metrics.studentFacultyRatio,
        totalEnrollment: u.metrics.totalEnrollment,
        undergradEnrollment: u.metrics.undergradEnrollment,
        gradEnrollment: u.metrics.gradEnrollment,
        percentPell: u.metrics.percentPell,
        percentFederalLoan: u.metrics.percentFederalLoan,
        medianEarnings6Yr: u.metrics.medianEarnings6Yr,
        medianEarnings10Yr: u.metrics.medianEarnings10Yr,
        medianDebt: u.metrics.medianDebt,
        repaymentRate3Yr: u.metrics.repaymentRate3Yr,
        reportingYear: u.metrics.reportingYear,
        sourceUrl: u.metrics.sourceUrl,
        refreshedAt: new Date(u.metrics.refreshedAt),
      },
      create: {
        universityId: dbUni.id,
        acceptanceRate: u.metrics.acceptanceRate,
        satReading25: u.metrics.satReading25,
        satReading75: u.metrics.satReading75,
        satMath25: u.metrics.satMath25,
        satMath75: u.metrics.satMath75,
        satAverage: u.metrics.satAverage,
        actComposite25: u.metrics.actComposite25,
        actComposite75: u.metrics.actComposite75,
        actMidpoint: u.metrics.actMidpoint,
        graduationRate6Yr: u.metrics.graduationRate6Yr,
        graduationRate4Yr: u.metrics.graduationRate4Yr,
        retentionRate: u.metrics.retentionRate,
        studentFacultyRatio: u.metrics.studentFacultyRatio,
        totalEnrollment: u.metrics.totalEnrollment,
        undergradEnrollment: u.metrics.undergradEnrollment,
        gradEnrollment: u.metrics.gradEnrollment,
        percentPell: u.metrics.percentPell,
        percentFederalLoan: u.metrics.percentFederalLoan,
        medianEarnings6Yr: u.metrics.medianEarnings6Yr,
        medianEarnings10Yr: u.metrics.medianEarnings10Yr,
        medianDebt: u.metrics.medianDebt,
        repaymentRate3Yr: u.metrics.repaymentRate3Yr,
        reportingYear: u.metrics.reportingYear,
        sourceUrl: u.metrics.sourceUrl,
        refreshedAt: new Date(u.metrics.refreshedAt),
      },
    });

    await prisma.universityCosts.upsert({
      where: { universityId: dbUni.id },
      update: {
        tuitionInState: u.costs.tuitionInState,
        tuitionOutOfState: u.costs.tuitionOutOfState,
        booksAndSupplies: u.costs.booksAndSupplies,
        roomAndBoardOnCampus: u.costs.roomAndBoardOnCampus,
        roomAndBoardOffCampus: u.costs.roomAndBoardOffCampus,
        otherExpensesOnCampus: u.costs.otherExpensesOnCampus,
        totalCostInStateOnCampus: u.costs.totalCostInStateOnCampus,
        totalCostOutOfStateOnCampus: u.costs.totalCostOutOfStateOnCampus,
        avgNetPriceOverall: u.costs.avgNetPriceOverall,
        avgNetPrice0To30k: u.costs.avgNetPrice0To30k,
        avgNetPrice30To48k: u.costs.avgNetPrice30To48k,
        avgNetPrice48To75k: u.costs.avgNetPrice48To75k,
        avgNetPrice75To110k: u.costs.avgNetPrice75To110k,
        avgNetPrice110kPlus: u.costs.avgNetPrice110kPlus,
        percentReceivingAid: u.costs.percentReceivingAid,
        reportingYear: u.costs.reportingYear,
        sourceUrl: u.costs.sourceUrl,
        refreshedAt: new Date(u.costs.refreshedAt),
      },
      create: {
        universityId: dbUni.id,
        tuitionInState: u.costs.tuitionInState,
        tuitionOutOfState: u.costs.tuitionOutOfState,
        booksAndSupplies: u.costs.booksAndSupplies,
        roomAndBoardOnCampus: u.costs.roomAndBoardOnCampus,
        roomAndBoardOffCampus: u.costs.roomAndBoardOffCampus,
        otherExpensesOnCampus: u.costs.otherExpensesOnCampus,
        totalCostInStateOnCampus: u.costs.totalCostInStateOnCampus,
        totalCostOutOfStateOnCampus: u.costs.totalCostOutOfStateOnCampus,
        avgNetPriceOverall: u.costs.avgNetPriceOverall,
        avgNetPrice0To30k: u.costs.avgNetPrice0To30k,
        avgNetPrice30To48k: u.costs.avgNetPrice30To48k,
        avgNetPrice48To75k: u.costs.avgNetPrice48To75k,
        avgNetPrice75To110k: u.costs.avgNetPrice75To110k,
        avgNetPrice110kPlus: u.costs.avgNetPrice110kPlus,
        percentReceivingAid: u.costs.percentReceivingAid,
        reportingYear: u.costs.reportingYear,
        sourceUrl: u.costs.sourceUrl,
        refreshedAt: new Date(u.costs.refreshedAt),
      },
    });

    await prisma.academicProgram.deleteMany({
      where: { universityId: dbUni.id },
    });
    if (u.programs.length > 0) {
      await prisma.academicProgram.createMany({
        data: u.programs.map((p) => ({
          universityId: dbUni.id,
          cipCode: p.cipCode,
          programName: p.programName,
          category: p.category,
          degreeLevel: p.degreeLevel,
          shareOfDegrees: p.shareOfDegrees,
          reportingYear: p.reportingYear,
          sourceUrl: p.sourceUrl,
        })),
      });
    }
  }

  console.log(`Seeding ${VERIFIED_TEXAS_SCHOLARSHIPS.length} verified Texas scholarships...`);
  for (const s of VERIFIED_TEXAS_SCHOLARSHIPS) {
    const universityId = s.universitySlug ? (slugToId.get(s.universitySlug) ?? null) : null;
    await prisma.scholarship.upsert({
      where: { slug: s.slug },
      update: {
        name: s.name,
        provider: s.provider,
        universityId,
        amountMin: s.amountMin,
        amountMax: s.amountMax,
        amountDisplay: s.amountDisplay,
        deadline: s.deadline,
        deadlineMonth: s.deadlineMonth,
        eligibilitySummary: s.eligibilitySummary,
        residencyRequired: s.residencyRequired,
        financialNeedBased: s.financialNeedBased,
        meritBased: s.meritBased,
        minGpa: s.minGpa,
        eligibleMajors: s.eligibleMajors,
        officialUrl: s.officialUrl,
        verifiedAt: new Date(s.verifiedAt),
        reportingYear: s.reportingYear,
        dataSourceId: thecbSource.id,
      },
      create: {
        slug: s.slug,
        name: s.name,
        provider: s.provider,
        universityId,
        amountMin: s.amountMin,
        amountMax: s.amountMax,
        amountDisplay: s.amountDisplay,
        deadline: s.deadline,
        deadlineMonth: s.deadlineMonth,
        eligibilitySummary: s.eligibilitySummary,
        residencyRequired: s.residencyRequired,
        financialNeedBased: s.financialNeedBased,
        meritBased: s.meritBased,
        minGpa: s.minGpa,
        eligibleMajors: s.eligibleMajors,
        officialUrl: s.officialUrl,
        verifiedAt: new Date(s.verifiedAt),
        reportingYear: s.reportingYear,
        dataSourceId: thecbSource.id,
      },
    });
  }

  console.log("Database seed completed successfully.");
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
