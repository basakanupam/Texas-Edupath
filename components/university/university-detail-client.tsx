"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  Scale,
  ExternalLink,
  MapPin,
  GraduationCap,
  DollarSign,
  Users,
  TrendingUp,
  CheckCircle2,
  ClipboardList,
  Award,
  ShieldAlert,
} from "lucide-react";
import type { ScholarshipRecord, UniversityRecord } from "@/lib/types";
import {
  formatCampusSetting,
  formatCurrency,
  formatDegreeLevel,
  formatInstitutionType,
  formatNumber,
  formatPercent,
  formatRatio,
  getInitials,
} from "@/lib/utils";
import { computeUniversityMatch } from "@/lib/matching/scoring-engine";
import { useStudentStore } from "@/components/providers/student-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/card";
import {
  NetPriceIncomeChart,
  ProgramShareChart,
} from "@/components/charts/university-charts";
import { CostOfAttendanceCalculator } from "@/components/university/cost-calculator";

export function UniversityDetailClient({
  university,
  scholarships,
}: {
  university: UniversityRecord;
  scholarships: ScholarshipRecord[];
}) {
  const {
    isSaved,
    toggleSaved,
    isCompared,
    toggleCompare,
    profile,
    applications,
    upsertApplication,
  } = useStudentStore();

  const saved = isSaved(university.slug);
  const compared = isCompared(university.slug);
  const trackedApp = applications.find(
    (a) => a.universitySlug === university.slug
  );

  const personalFit = useMemo(
    () => computeUniversityMatch(university, profile),
    [university, profile]
  );

  const m = university.metrics;
  const c = university.costs;

  const satRange =
    m.satReading25 !== null &&
    m.satMath25 !== null &&
    m.satReading75 !== null &&
    m.satMath75 !== null
      ? `${m.satReading25 + m.satMath25} – ${m.satReading75 + m.satMath75}`
      : m.satAverage !== null
        ? `Avg ${m.satAverage}`
        : "Not available";

  const actRange =
    m.actComposite25 !== null && m.actComposite75 !== null
      ? `${m.actComposite25} – ${m.actComposite75}`
      : m.actMidpoint !== null
        ? `Midpoint ${m.actMidpoint}`
        : "Not available";

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Breadcrumb */}
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/universities"
          className="inline-flex items-center gap-1.5 text-sm text-[#94A3B8] hover:text-[#22D3EE] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Texas University Explorer
        </Link>
        <span className="text-xs text-[#94A3B8]">
          IPEDS UNITID: <strong className="text-[#F8FAFC]">{university.unitId}</strong>
        </span>
      </div>

      {/* Hero Profile Header */}
      <section className="glass-panel rounded-[22px] p-6 sm:p-8 bg-gradient-to-br from-[#172033]/95 via-[#111827]/95 to-[#0B1221]">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex items-start gap-4 sm:gap-5">
            <div className="flex h-16 w-16 sm:h-20 sm:w-20 shrink-0 items-center justify-center rounded-2xl border border-[#22D3EE]/35 bg-[#080D18] font-display text-xl sm:text-2xl font-extrabold text-[#22D3EE] shadow-lg shadow-[#22D3EE]/10">
              {getInitials(university.name)}
            </div>
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="cyan">
                  {formatInstitutionType(university.institutionType)}
                </Badge>
                <Badge variant="slate">{university.region}</Badge>
                <Badge variant="violet">
                  Highest Degree: {formatDegreeLevel(university.highestDegree)}
                </Badge>
              </div>
              <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-[#F8FAFC]">
                {university.name}
              </h1>
              <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[#94A3B8]">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-[#60A5FA]" />
                  {university.city}, Texas {university.zip ?? ""}
                </span>
                <span>· {formatCampusSetting(university.campusSetting)}</span>
                <span>· {university.campusSize} Campus</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              type="button"
              variant={saved ? "primary" : "secondary"}
              size="md"
              onClick={() => toggleSaved(university.slug)}
            >
              {saved ? (
                <BookmarkCheck className="h-4 w-4" />
              ) : (
                <Bookmark className="h-4 w-4" />
              )}
              {saved ? "Saved" : "Save University"}
            </Button>

            <Button
              type="button"
              variant={compared ? "primary" : "outline"}
              size="md"
              onClick={() => toggleCompare(university.slug)}
            >
              <Scale className="h-4 w-4" />
              {compared ? "In Comparison" : "Add to Compare"}
            </Button>

            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={() =>
                upsertApplication(university.slug, university.name, {
                  status: trackedApp ? trackedApp.status : "PLANNING",
                })
              }
            >
              <ClipboardList className="h-4 w-4 text-[#22D3EE]" />
              {trackedApp ? `Tracked (${trackedApp.status})` : "Track Application"}
            </Button>
          </div>
        </div>

        {/* Overview & Official Links */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 border-t border-slate-800/80 pt-6">
          <div className="lg:col-span-8 space-y-3">
            <p className="text-sm leading-relaxed text-slate-300">
              {university.overview}
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              {university.websiteUrl && (
                <a
                  href={university.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#0B1221] px-3.5 py-2 text-xs font-medium text-[#F8FAFC] hover:border-[#22D3EE]/60 hover:text-[#22D3EE] transition-colors"
                >
                  Official University Website
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
              {university.netPriceCalcUrl && (
                <a
                  href={university.netPriceCalcUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#0B1221] px-3.5 py-2 text-xs font-medium text-[#F8FAFC] hover:border-[#22D3EE]/60 hover:text-[#22D3EE] transition-colors"
                >
                  Official Net Price Calculator
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
              <a
                href={university.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#0B1221] px-3.5 py-2 text-xs font-medium text-[#94A3B8] hover:text-[#22D3EE] transition-colors"
              >
                Verify on College Scorecard
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-4 rounded-2xl border border-[#22D3EE]/30 bg-[#0B1221]/90 p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">
                  Your Personalized Fit
                </p>
                <p className="text-[11px] text-[#94A3B8]">
                  Deterministic weighted preference alignment
                </p>
              </div>
              <div className="text-right">
                <span className="font-display text-3xl font-extrabold text-[#22D3EE]">
                  {personalFit.overallScore}
                </span>
                <span className="text-xs text-[#94A3B8]">/100</span>
              </div>
            </div>
            <p className="mt-2 text-[11px] text-[#94A3B8]">
              Fit score ≠ admission probability.{" "}
              <Link
                href="/find-my-match"
                className="text-[#22D3EE] underline hover:no-underline"
              >
                Customize your profile & weights
              </Link>
              .
            </p>
          </div>
        </div>
      </section>

      {/* Top KPI Summary Cards */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="glass-card p-5">
          <div className="flex items-center gap-2 text-xs text-[#94A3B8] mb-2">
            <DollarSign className="h-4 w-4 text-[#22D3EE]" />
            In-State Tuition / Fees
          </div>
          <p className="font-display text-2xl font-bold text-[#F8FAFC]">
            {formatCurrency(c.tuitionInState)}
          </p>
          <p className="text-xs text-[#94A3B8] mt-1">
            Out-of-state: {formatCurrency(c.tuitionOutOfState)}
          </p>
        </div>

        <div className="glass-card p-5">
          <div className="flex items-center gap-2 text-xs text-[#94A3B8] mb-2">
            <DollarSign className="h-4 w-4 text-emerald-400" />
            IPEDS Average Net Price
          </div>
          <p className="font-display text-2xl font-bold text-[#22D3EE]">
            {formatCurrency(c.avgNetPriceOverall)}
          </p>
          <p className="text-xs text-[#94A3B8] mt-1">
            Total COA (In-State): {formatCurrency(c.totalCostInStateOnCampus)}
          </p>
        </div>

        <div className="glass-card p-5">
          <div className="flex items-center gap-2 text-xs text-[#94A3B8] mb-2">
            <GraduationCap className="h-4 w-4 text-[#8B5CF6]" />
            Acceptance Rate
          </div>
          <p className="font-display text-2xl font-bold text-[#F8FAFC]">
            {university.openAdmissions
              ? "Open Admissions"
              : formatPercent(m.acceptanceRate, 0)}
          </p>
          <p className="text-xs text-[#94A3B8] mt-1">SAT 25–75%: {satRange}</p>
        </div>

        <div className="glass-card p-5">
          <div className="flex items-center gap-2 text-xs text-[#94A3B8] mb-2">
            <TrendingUp className="h-4 w-4 text-[#60A5FA]" />
            6-Yr Graduation & Outcomes
          </div>
          <p className="font-display text-2xl font-bold text-[#F8FAFC]">
            {formatPercent(m.graduationRate6Yr, 0)}
          </p>
          <p className="text-xs text-[#94A3B8] mt-1">
            10-Yr Median Earnings: {formatCurrency(m.medianEarnings10Yr)}
          </p>
        </div>
      </section>

      {/* Personalized Fit Factor Breakdown */}
      <section className="glass-card p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-[#F8FAFC]">
              Explainable Fit Breakdown
            </h2>
            <p className="text-xs text-[#94A3B8]">
              Calculated deterministically from your saved preferences and
              verified IPEDS metrics ({personalFit.dataCompletenessPercent}%
              data coverage).
            </p>
          </div>
          <Badge variant="slate">Not an admission guarantee</Badge>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {personalFit.factors.map((f) => (
            <div
              key={f.key}
              className="rounded-2xl border border-slate-800 bg-[#0B1221] p-4 space-y-2"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#F8FAFC]">{f.label}</span>
                <span className="font-bold text-[#22D3EE]">
                  {f.rawScore}/100{" "}
                  <span className="font-normal text-[#94A3B8]">
                    ({Math.round(f.weightNormalized * 100)}% wt)
                  </span>
                </span>
              </div>
              <ProgressBar value={f.rawScore} label={`${f.label} score`} />
              <p className="text-[11px] leading-relaxed text-[#94A3B8]">
                {f.explanation}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Admissions, Campus Life & Career Outcomes */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="glass-card p-6 space-y-3">
          <h2 className="font-display text-lg font-bold text-[#F8FAFC] flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-[#22D3EE]" />
            Admissions & Selectivity
          </h2>
          <dl className="divide-y divide-slate-800/80 text-sm">
            <div className="py-2.5 flex justify-between gap-2">
              <dt className="text-[#94A3B8]">Acceptance Rate</dt>
              <dd className="font-semibold text-[#F8FAFC]">
                {university.openAdmissions
                  ? "Open Admissions"
                  : formatPercent(m.acceptanceRate, 1)}
              </dd>
            </div>
            <div className="py-2.5 flex justify-between gap-2">
              <dt className="text-[#94A3B8]">SAT (25th–75th)</dt>
              <dd className="font-semibold text-[#F8FAFC]">{satRange}</dd>
            </div>
            <div className="py-2.5 flex justify-between gap-2">
              <dt className="text-[#94A3B8]">ACT Composite</dt>
              <dd className="font-semibold text-[#F8FAFC]">{actRange}</dd>
            </div>
            <div className="py-2.5 flex justify-between gap-2">
              <dt className="text-[#94A3B8]">Testing Policy</dt>
              <dd className="font-medium text-right text-slate-300 text-xs max-w-[190px]">
                {university.testPolicy || "Not available"}
              </dd>
            </div>
            <div className="py-2.5 flex justify-between gap-2">
              <dt className="text-[#94A3B8]">Deadlines</dt>
              <dd className="font-medium text-right text-slate-300 text-xs">
                {university.applicationDeadline || "Verify on admissions portal"}
              </dd>
            </div>
          </dl>
        </div>

        <div className="glass-card p-6 space-y-3">
          <h2 className="font-display text-lg font-bold text-[#F8FAFC] flex items-center gap-2">
            <Users className="h-5 w-5 text-[#8B5CF6]" />
            Enrollment & Campus Life
          </h2>
          <dl className="divide-y divide-slate-800/80 text-sm">
            <div className="py-2.5 flex justify-between gap-2">
              <dt className="text-[#94A3B8]">Undergraduate Students</dt>
              <dd className="font-semibold text-[#F8FAFC]">
                {formatNumber(m.undergradEnrollment)}
              </dd>
            </div>
            <div className="py-2.5 flex justify-between gap-2">
              <dt className="text-[#94A3B8]">Graduate Students</dt>
              <dd className="font-semibold text-[#F8FAFC]">
                {formatNumber(m.gradEnrollment)}
              </dd>
            </div>
            <div className="py-2.5 flex justify-between gap-2">
              <dt className="text-[#94A3B8]">Student-Faculty Ratio</dt>
              <dd className="font-semibold text-[#F8FAFC]">
                {formatRatio(m.studentFacultyRatio)}
              </dd>
            </div>
            <div className="py-2.5 flex justify-between gap-2">
              <dt className="text-[#94A3B8]">Campus Setting</dt>
              <dd className="font-semibold text-[#F8FAFC]">
                {formatCampusSetting(university.campusSetting)}
              </dd>
            </div>
            <div className="py-2.5 flex justify-between gap-2">
              <dt className="text-[#94A3B8]">On-Campus Housing</dt>
              <dd className="font-semibold text-[#F8FAFC]">
                {university.housingAvailable === true
                  ? "Reported Available"
                  : "Not available / Commuter"}
              </dd>
            </div>
          </dl>
        </div>

        <div className="glass-card p-6 space-y-3">
          <h2 className="font-display text-lg font-bold text-[#F8FAFC] flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-emerald-400" />
            Verified Outcomes & Aid
          </h2>
          <dl className="divide-y divide-slate-800/80 text-sm">
            <div className="py-2.5 flex justify-between gap-2">
              <dt className="text-[#94A3B8]">First-Year Retention</dt>
              <dd className="font-semibold text-[#F8FAFC]">
                {formatPercent(m.retentionRate, 0)}
              </dd>
            </div>
            <div className="py-2.5 flex justify-between gap-2">
              <dt className="text-[#94A3B8]">6-Year Graduation Rate</dt>
              <dd className="font-semibold text-[#F8FAFC]">
                {formatPercent(m.graduationRate6Yr, 0)}
              </dd>
            </div>
            <div className="py-2.5 flex justify-between gap-2">
              <dt className="text-[#94A3B8]">Median Earnings (6 Yr / 10 Yr)</dt>
              <dd className="font-semibold text-emerald-300">
                {formatCurrency(m.medianEarnings6Yr)} /{" "}
                {formatCurrency(m.medianEarnings10Yr)}
              </dd>
            </div>
            <div className="py-2.5 flex justify-between gap-2">
              <dt className="text-[#94A3B8]">Median Completer Debt</dt>
              <dd className="font-semibold text-[#F8FAFC]">
                {formatCurrency(m.medianDebt)}
              </dd>
            </div>
            <div className="py-2.5 flex justify-between gap-2">
              <dt className="text-[#94A3B8]">Pell Grant / Fed Loan Rate</dt>
              <dd className="font-semibold text-[#F8FAFC]">
                {formatPercent(m.percentPell, 0)} /{" "}
                {formatPercent(m.percentFederalLoan, 0)}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Interactive Recharts Visualizations */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="glass-card p-6 space-y-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
              IPEDS Average Net Price by Family Income
            </h2>
            <p className="text-xs text-[#94A3B8]">
              Average annual cost paid by Title IV aided students after grants
              and scholarships ({c.reportingYear}).
            </p>
          </div>
          <NetPriceIncomeChart costs={c} />
        </div>

        <div className="glass-card p-6 space-y-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
              Academic Program Distribution (IPEDS CIP)
            </h2>
            <p className="text-xs text-[#94A3B8]">
              Share of undergraduate degrees conferred across major academic
              fields.
            </p>
          </div>
          <ProgramShareChart programs={university.programs} />
        </div>
      </section>

      {/* Interactive Cost-of-Attendance Calculator */}
      <CostOfAttendanceCalculator university={university} />

      {/* Relevant Verified Scholarships */}
      <section className="glass-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-[#F8FAFC] flex items-center gap-2">
              <Award className="h-5 w-5 text-amber-400" />
              Verified Scholarships & State Grants
            </h2>
            <p className="text-xs text-[#94A3B8]">
              Institutional and Texas state financial aid programs applicable to{" "}
              {university.name}.
            </p>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/scholarships">Browse All Scholarships</Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {scholarships.slice(0, 6).map((s) => (
            <a
              key={s.id}
              href={s.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-2xl border border-slate-800 bg-[#0B1221] p-4 hover:border-[#22D3EE]/50 transition-colors block"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-semibold text-[#F8FAFC]">{s.name}</p>
                <ExternalLink className="h-3.5 w-3.5 text-[#94A3B8] shrink-0 mt-0.5" />
              </div>
              <p className="text-xs text-[#94A3B8] mt-1">{s.provider}</p>
              <p className="text-xs font-medium text-emerald-300 mt-2">
                {s.amountDisplay}
              </p>
              <p className="text-[11px] text-[#94A3B8] mt-1">
                Deadline: {s.deadline}
              </p>
            </a>
          ))}
        </div>
      </section>

      {/* Data Provenance Footer Box */}
      <section className="rounded-2xl border border-slate-800 bg-[#0B1221]/90 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#94A3B8]">
        <div className="flex items-start gap-2.5">
          <ShieldAlert className="h-4 w-4 text-[#22D3EE] shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-[#F8FAFC]">
              Authoritative Provenance & Reporting Year
            </p>
            <p className="mt-0.5">
              Source: {university.dataSourceName} · Reporting Window:{" "}
              {university.reportingYear} · Last Refreshed:{" "}
              {new Date(university.refreshedAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "short",
                day: "numeric",
              })}
              . Any field shown as &ldquo;Not available&rdquo; was not reported
              in the federal release.
            </p>
          </div>
        </div>
        <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 hidden sm:block" />
      </section>
    </div>
  );
}
