"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import {
  Scale,
  Plus,
  X,
  Share2,
  Check,
  Sparkles,
  Award,
  ExternalLink,
} from "lucide-react";
import type { UniversityRecord } from "@/lib/types";
import { useStudentStore } from "@/components/providers/student-store";
import { computeUniversityMatch } from "@/lib/matching/scoring-engine";
import {
  formatCampusSetting,
  formatCurrency,
  formatInstitutionTypeShort,
  formatNumber,
  formatPercent,
  formatRatio,
} from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/card";

export function CompareClient({
  universities,
  reportingYear,
}: {
  universities: UniversityRecord[];
  reportingYear: string;
}) {
  const searchParams = useSearchParams();
  const { compareSlugs, setCompareSlugs, toggleCompare, profile } =
    useStudentStore();

  const [pickerQuery, setPickerQuery] = useState("");
  const [copied, setCopied] = useState(false);

  // Support privacy-safe shareable URL: /compare?schools=slug1,slug2
  useEffect(() => {
    const param = searchParams.get("schools");
    if (param) {
      const parsed = param
        .split(",")
        .map((s) => s.trim())
        .filter((s) => universities.some((u) => u.slug === s))
        .slice(0, 4);
      if (parsed.length > 0) {
        setCompareSlugs(parsed);
      }
    }
  }, [searchParams, universities, setCompareSlugs]);

  const activeSlugs = useMemo(() => {
    if (compareSlugs.length > 0) return compareSlugs;
    // Helpful default starter comparison of 3 diverse flagship Texas campuses
    return universities.slice(0, 3).map((u) => u.slug);
  }, [compareSlugs, universities]);

  const selectedUnis = useMemo(
    () =>
      activeSlugs
        .map((slug) => universities.find((u) => u.slug === slug))
        .filter((u): u is UniversityRecord => Boolean(u)),
    [activeSlugs, universities]
  );

  const matchMap = useMemo(() => {
    const map = new Map<string, ReturnType<typeof computeUniversityMatch>>();
    for (const u of selectedUnis) {
      map.set(u.slug, computeUniversityMatch(u, profile));
    }
    return map;
  }, [selectedUnis, profile]);

  const pickerResults = useMemo(() => {
    const q = pickerQuery.trim().toLowerCase();
    if (!q) return [];
    return universities
      .filter(
        (u) =>
          !activeSlugs.includes(u.slug) &&
          (u.name.toLowerCase().includes(q) || u.city.toLowerCase().includes(q))
      )
      .slice(0, 6);
  }, [pickerQuery, universities, activeSlugs]);

  const handleCopyShareLink = async () => {
    const url = `${window.location.origin}/compare?schools=${encodeURIComponent(
      selectedUnis.map((u) => u.slug).join(",")
    )}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard blocked
    }
  };

  // Highlighted differences
  const bestNetPrice = useMemo(() => {
    const valid = selectedUnis.filter((u) => u.costs.avgNetPriceOverall !== null);
    if (!valid.length) return null;
    return valid.reduce((a, b) =>
      (a.costs.avgNetPriceOverall ?? Infinity) <=
      (b.costs.avgNetPriceOverall ?? Infinity)
        ? a
        : b
    );
  }, [selectedUnis]);

  const bestGradRate = useMemo(() => {
    const valid = selectedUnis.filter(
      (u) => u.metrics.graduationRate6Yr !== null
    );
    if (!valid.length) return null;
    return valid.reduce((a, b) =>
      (a.metrics.graduationRate6Yr ?? 0) >= (b.metrics.graduationRate6Yr ?? 0)
        ? a
        : b
    );
  }, [selectedUnis]);

  const bestEarnings = useMemo(() => {
    const valid = selectedUnis.filter(
      (u) => u.metrics.medianEarnings10Yr !== null
    );
    if (!valid.length) return null;
    return valid.reduce((a, b) =>
      (a.metrics.medianEarnings10Yr ?? 0) >= (b.metrics.medianEarnings10Yr ?? 0)
        ? a
        : b
    );
  }, [selectedUnis]);

  const topFitUni = useMemo(() => {
    if (!selectedUnis.length) return null;
    return [...selectedUnis].sort(
      (a, b) =>
        (matchMap.get(b.slug)?.overallScore ?? 0) -
        (matchMap.get(a.slug)?.overallScore ?? 0)
    )[0];
  }, [selectedUnis, matchMap]);

  // Recharts datasets
  const costChartData = selectedUnis.map((u) => ({
    name: u.alias || u.name.replace(/^The University of Texas at /, "UT ").slice(0, 22),
    "In-State Tuition": u.costs.tuitionInState ?? 0,
    "Avg. Net Price": u.costs.avgNetPriceOverall ?? 0,
    "Total COA (In-State)": u.costs.totalCostInStateOnCampus ?? 0,
  }));

  const outcomesChartData = selectedUnis.map((u) => ({
    name: u.alias || u.name.replace(/^The University of Texas at /, "UT ").slice(0, 22),
    "6-Yr Graduation %":
      u.metrics.graduationRate6Yr !== null
        ? Math.round(u.metrics.graduationRate6Yr * 100)
        : 0,
    "Retention %":
      u.metrics.retentionRate !== null
        ? Math.round(u.metrics.retentionRate * 100)
        : 0,
    "Fit Score": matchMap.get(u.slug)?.overallScore ?? 0,
  }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <Badge variant="violet" className="mb-2">
            <Scale className="h-3.5 w-3.5" />
            Side-by-Side Comparison · {reportingYear}
          </Badge>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#F8FAFC]">
            Compare Texas Universities
          </h1>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Compare up to 4 institutions across academics, selectivity, sticker
            tuition, IPEDS net price, outcomes, and your personalized fit score.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="md"
            onClick={handleCopyShareLink}
          >
            {copied ? (
              <Check className="h-4 w-4 text-emerald-400" />
            ) : (
              <Share2 className="h-4 w-4 text-[#22D3EE]" />
            )}
            {copied ? "Privacy-Safe Link Copied!" : "Share Comparison Link"}
          </Button>
          <Button asChild variant="outline" size="md">
            <Link href="/universities">Browse Directory</Link>
          </Button>
        </div>
      </div>

      {/* Add Institution Picker */}
      <div className="glass-panel rounded-2xl p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="relative flex-1">
            <Input
              type="search"
              placeholder={
                activeSlugs.length >= 4
                  ? "Maximum 4 institutions selected — remove one to add another"
                  : "Search to add a Texas college or university (up to 4)..."
              }
              disabled={activeSlugs.length >= 4}
              value={pickerQuery}
              onChange={(e) => setPickerQuery(e.target.value)}
            />
            {pickerResults.length > 0 && (
              <div className="absolute left-0 right-0 top-full z-30 mt-1.5 rounded-xl border border-slate-700 bg-[#0B1221] shadow-2xl overflow-hidden">
                {pickerResults.map((u) => (
                  <button
                    key={u.slug}
                    type="button"
                    onClick={() => {
                      setCompareSlugs([...activeSlugs, u.slug]);
                      setPickerQuery("");
                    }}
                    className="flex w-full items-center justify-between px-4 py-2.5 text-left text-sm hover:bg-[#172033] cursor-pointer"
                  >
                    <span>
                      <strong className="text-[#F8FAFC]">{u.name}</strong>{" "}
                      <span className="text-xs text-[#94A3B8]">
                        ({u.city}, TX)
                      </span>
                    </span>
                    <Plus className="h-4 w-4 text-[#22D3EE]" />
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {selectedUnis.map((u) => (
              <span
                key={u.slug}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#22D3EE]/35 bg-[#172033] px-3 py-1.5 text-xs font-medium text-[#F8FAFC]"
              >
                <span className="max-w-[150px] truncate">{u.name}</span>
                <button
                  type="button"
                  aria-label={`Remove ${u.name}`}
                  onClick={() => {
                    if (compareSlugs.length === 0) {
                      setCompareSlugs(
                        activeSlugs.filter((s) => s !== u.slug)
                      );
                    } else {
                      toggleCompare(u.slug);
                    }
                  }}
                  className="text-[#94A3B8] hover:text-rose-400 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            ))}
          </div>
        </div>
        <p className="text-[11px] text-[#94A3B8]">
          Shared comparison URLs contain only public institution slugs — never
          your GPA, test scores, or personal details.
        </p>
      </div>

      {/* Highlighted Takeaways */}
      {selectedUnis.length >= 2 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {topFitUni && (
            <div className="glass-card p-4 border-[#22D3EE]/35">
              <p className="text-[11px] uppercase tracking-wider text-[#22D3EE] font-semibold flex items-center gap-1">
                <Sparkles className="h-3.5 w-3.5" /> Highest Personal Fit
              </p>
              <p className="mt-1 font-display text-sm font-bold text-[#F8FAFC] truncate">
                {topFitUni.name}
              </p>
              <p className="text-xs text-[#94A3B8] mt-0.5">
                {matchMap.get(topFitUni.slug)?.overallScore}/100 weighted fit
                score
              </p>
            </div>
          )}
          {bestNetPrice && (
            <div className="glass-card p-4">
              <p className="text-[11px] uppercase tracking-wider text-emerald-400 font-semibold flex items-center gap-1">
                <Award className="h-3.5 w-3.5" /> Lowest Avg. Net Price
              </p>
              <p className="mt-1 font-display text-sm font-bold text-[#F8FAFC] truncate">
                {bestNetPrice.name}
              </p>
              <p className="text-xs text-[#94A3B8] mt-0.5">
                {formatCurrency(bestNetPrice.costs.avgNetPriceOverall)}/yr IPEDS
                net price
              </p>
            </div>
          )}
          {bestGradRate && (
            <div className="glass-card p-4">
              <p className="text-[11px] uppercase tracking-wider text-[#60A5FA] font-semibold">
                Highest 6-Yr Graduation
              </p>
              <p className="mt-1 font-display text-sm font-bold text-[#F8FAFC] truncate">
                {bestGradRate.name}
              </p>
              <p className="text-xs text-[#94A3B8] mt-0.5">
                {formatPercent(bestGradRate.metrics.graduationRate6Yr, 0)}{" "}
                completion rate
              </p>
            </div>
          )}
          {bestEarnings && (
            <div className="glass-card p-4">
              <p className="text-[11px] uppercase tracking-wider text-[#C4B5FD] font-semibold">
                Highest 10-Yr Median Earnings
              </p>
              <p className="mt-1 font-display text-sm font-bold text-[#F8FAFC] truncate">
                {bestEarnings.name}
              </p>
              <p className="text-xs text-[#94A3B8] mt-0.5">
                {formatCurrency(bestEarnings.metrics.medianEarnings10Yr)}/yr
                post-entry
              </p>
            </div>
          )}
        </div>
      )}

      {/* Interactive Recharts Comparison Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="glass-card p-5 space-y-3">
          <div>
            <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
              Sticker Cost vs. IPEDS Average Net Price
            </h2>
            <p className="text-xs text-[#94A3B8]">
              Annual USD comparison across selected campuses
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={costChartData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(148,163,184,0.12)"
                />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "#94A3B8", fontSize: 11 }}
                />
                <YAxis
                  tick={{ fill: "#94A3B8", fontSize: 11 }}
                  tickFormatter={(v: number) => `$${Math.round(v / 1000)}k`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0B1221",
                    border: "1px solid rgba(34,211,238,0.35)",
                    borderRadius: "12px",
                    color: "#F8FAFC",
                    fontSize: "12px",
                  }}
                  formatter={(v: number) => formatCurrency(v)}
                />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                <Bar dataKey="In-State Tuition" fill="#60A5FA" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Avg. Net Price" fill="#22D3EE" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Total COA (In-State)" fill="#8B5CF6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-5 space-y-3">
          <div>
            <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
              Graduation, Retention & Personalized Fit
            </h2>
            <p className="text-xs text-[#94A3B8]">
              Percentage / 0–100 score comparison
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={outcomesChartData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(148,163,184,0.12)"
                />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "#94A3B8", fontSize: 11 }}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: "#94A3B8", fontSize: 11 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0B1221",
                    border: "1px solid rgba(139,92,246,0.4)",
                    borderRadius: "12px",
                    color: "#F8FAFC",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                <Bar dataKey="6-Yr Graduation %" fill="#34D399" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Retention %" fill="#60A5FA" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Fit Score" fill="#22D3EE" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Detailed Side-by-Side Comparison Matrix */}
      <div className="glass-card overflow-x-auto">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-800 bg-[#0B1221]/90">
              <th className="p-4 text-xs font-semibold uppercase tracking-wider text-[#94A3B8] w-52">
                Verified Metric
              </th>
              {selectedUnis.map((u) => (
                <th key={u.slug} className="p-4 align-top">
                  <Link
                    href={`/universities/${u.slug}`}
                    className="font-display text-base font-bold text-[#F8FAFC] hover:text-[#22D3EE] transition-colors inline-flex items-center gap-1"
                  >
                    {u.name}
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                  </Link>
                  <p className="text-xs font-normal text-[#94A3B8] mt-0.5">
                    {u.city}, TX · {formatInstitutionTypeShort(u.institutionType)}
                  </p>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80">
            {[
              {
                label: "Personalized Fit Score",
                render: (u: UniversityRecord) => (
                  <span className="font-display text-base font-bold text-[#22D3EE]">
                    {matchMap.get(u.slug)?.overallScore ?? "—"} / 100
                  </span>
                ),
              },
              {
                label: "In-State Tuition & Fees",
                render: (u: UniversityRecord) =>
                  formatCurrency(u.costs.tuitionInState),
              },
              {
                label: "Out-of-State Tuition",
                render: (u: UniversityRecord) =>
                  formatCurrency(u.costs.tuitionOutOfState),
              },
              {
                label: "Total COA (In-State On-Campus)",
                render: (u: UniversityRecord) =>
                  formatCurrency(u.costs.totalCostInStateOnCampus),
              },
              {
                label: "IPEDS Average Net Price",
                render: (u: UniversityRecord) => (
                  <span
                    className={
                      bestNetPrice?.slug === u.slug
                        ? "font-bold text-emerald-300"
                        : "text-[#F8FAFC]"
                    }
                  >
                    {formatCurrency(u.costs.avgNetPriceOverall)}
                  </span>
                ),
              },
              {
                label: "Net Price ($48k–$75k Income)",
                render: (u: UniversityRecord) =>
                  formatCurrency(u.costs.avgNetPrice48To75k),
              },
              {
                label: "Acceptance Rate",
                render: (u: UniversityRecord) =>
                  u.openAdmissions
                    ? "Open Admissions"
                    : formatPercent(u.metrics.acceptanceRate, 0),
              },
              {
                label: "SAT Average / ACT Midpoint",
                render: (u: UniversityRecord) =>
                  `${u.metrics.satAverage ?? "N/A"} / ${u.metrics.actMidpoint ?? "N/A"}`,
              },
              {
                label: "6-Year Graduation Rate",
                render: (u: UniversityRecord) => (
                  <span
                    className={
                      bestGradRate?.slug === u.slug
                        ? "font-bold text-emerald-300"
                        : "text-[#F8FAFC]"
                    }
                  >
                    {formatPercent(u.metrics.graduationRate6Yr, 0)}
                  </span>
                ),
              },
              {
                label: "First-Year Retention Rate",
                render: (u: UniversityRecord) =>
                  formatPercent(u.metrics.retentionRate, 0),
              },
              {
                label: "10-Yr Median Earnings",
                render: (u: UniversityRecord) => (
                  <span
                    className={
                      bestEarnings?.slug === u.slug
                        ? "font-bold text-[#22D3EE]"
                        : "text-[#F8FAFC]"
                    }
                  >
                    {formatCurrency(u.metrics.medianEarnings10Yr)}
                  </span>
                ),
              },
              {
                label: "Median Completer Debt",
                render: (u: UniversityRecord) =>
                  formatCurrency(u.metrics.medianDebt),
              },
              {
                label: "Undergraduate Enrollment",
                render: (u: UniversityRecord) =>
                  formatNumber(u.metrics.undergradEnrollment),
              },
              {
                label: "Student-to-Faculty Ratio",
                render: (u: UniversityRecord) =>
                  formatRatio(u.metrics.studentFacultyRatio),
              },
              {
                label: "Campus Setting & Size",
                render: (u: UniversityRecord) =>
                  `${formatCampusSetting(u.campusSetting)} · ${u.campusSize}`,
              },
              {
                label: "Top IPEDS Programs",
                render: (u: UniversityRecord) =>
                  u.programs.length > 0
                    ? u.programs
                        .slice(0, 3)
                        .map((p) => p.category)
                        .join(", ")
                    : "Not available",
              },
            ].map((row) => (
              <tr key={row.label} className="hover:bg-[#172033]/50">
                <td className="p-4 text-xs font-medium text-[#94A3B8]">
                  {row.label}
                </td>
                {selectedUnis.map((u) => (
                  <td key={u.slug} className="p-4 text-sm text-[#F8FAFC]">
                    {row.render(u)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
