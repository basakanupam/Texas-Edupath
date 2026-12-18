"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  Sliders,
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  Scale,
  ArrowUpRight,
  CheckCircle2,
  Info,
  RotateCcw,
} from "lucide-react";
import type {
  MatchRecommendation,
  PriorityWeights,
  UniversityRecord,
} from "@/lib/types";
import {
  DEFAULT_PRIORITY_WEIGHTS,
  generateMatchRecommendations,
} from "@/lib/matching/scoring-engine";
import { useStudentStore } from "@/components/providers/student-store";
import {
  formatCurrency,
  formatInstitutionTypeShort,
  formatPercent,
} from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/card";

type TabKey = "best" | "value" | "aspirations" | "additional";

export function MyMatchesClient({
  universities,
  reportingYear,
}: {
  universities: UniversityRecord[];
  reportingYear: string;
}) {
  const {
    profile,
    setProfile,
    isSaved,
    toggleSaved,
    isCompared,
    toggleCompare,
  } = useStudentStore();

  const [activeTab, setActiveTab] = useState<TabKey>("best");
  const [showWeights, setShowWeights] = useState(false);

  const results = useMemo(
    () => generateMatchRecommendations(universities, profile, 40),
    [universities, profile]
  );

  const tabs: Array<{
    key: TabKey;
    label: string;
    items: MatchRecommendation[];
    badge: "cyan" | "emerald" | "violet" | "slate";
  }> = [
    {
      key: "best",
      label: "Best Matches",
      items: results.bestMatches,
      badge: "cyan",
    },
    {
      key: "value",
      label: "Best Value",
      items: results.bestValue,
      badge: "emerald",
    },
    {
      key: "aspirations",
      label: "Academic Aspirations",
      items: results.academicAspirations,
      badge: "violet",
    },
    {
      key: "additional",
      label: "Additional Options",
      items: results.additionalOptions,
      badge: "slate",
    },
  ];

  const activeItems =
    tabs.find((t) => t.key === activeTab)?.items ?? results.all;

  const weightKeys: Array<{ key: keyof PriorityWeights; label: string }> = [
    { key: "programFit", label: "Program Fit" },
    { key: "affordability", label: "Affordability" },
    { key: "academicAlignment", label: "Academic Alignment" },
    { key: "outcomes", label: "Outcomes" },
    { key: "location", label: "Location" },
    { key: "campusEnvironment", label: "Campus Env." },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <Badge variant="cyan" className="mb-2">
            <Sparkles className="h-3.5 w-3.5" />
            Explainable Recommendations · {reportingYear}
          </Badge>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#F8FAFC]">
            Your Personalized Texas Matches
          </h1>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Scored deterministically across{" "}
            <strong className="text-[#F8FAFC]">{universities.length}</strong>{" "}
            verified Texas institutions using your preferences and custom
            weights.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="md"
            onClick={() => setShowWeights((v) => !v)}
          >
            <Sliders className="h-4 w-4 text-[#22D3EE]" />
            {showWeights ? "Hide Weight Sliders" : "Tune Priority Weights"}
          </Button>
          <Button asChild variant="outline" size="md">
            <Link href="/find-my-match">Edit Questionnaire</Link>
          </Button>
        </div>
      </div>

      {/* Mandatory Transparency Disclaimer */}
      <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 flex items-start gap-3 text-xs text-amber-200">
        <Info className="h-4 w-4 shrink-0 mt-0.5 text-amber-400" />
        <p>
          <strong>Important:</strong> A match score (0–100) measures how closely
          an institution aligns with your stated priorities and verified IPEDS
          metrics. <strong>Match score ≠ admission probability.</strong> Texas
          EduPath never guarantees admission or invents acceptance odds.
        </p>
      </div>

      {/* Live Weight Customizer */}
      {showWeights && (
        <div className="glass-panel rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-[#F8FAFC]">
              Live Weight Calibration (Normalized to 100%)
            </h2>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() =>
                setProfile({
                  ...profile,
                  weights: { ...DEFAULT_PRIORITY_WEIGHTS },
                })
              }
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Defaults
            </Button>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {weightKeys.map((wk) => (
              <div
                key={wk.key}
                className="rounded-xl border border-slate-800 bg-[#0B1221] p-3 space-y-1.5"
              >
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-[#F8FAFC]">{wk.label}</span>
                  <span className="font-bold text-[#22D3EE]">
                    {Math.round(results.normalizedWeights[wk.key] * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={50}
                  step={5}
                  value={profile.weights[wk.key]}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      weights: {
                        ...profile.weights,
                        [wk.key]: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full accent-[#22D3EE]"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
              activeTab === tab.key
                ? "border-[#22D3EE] bg-[#22D3EE]/15 text-[#F8FAFC]"
                : "border-slate-800 bg-[#111827] text-[#94A3B8] hover:text-[#F8FAFC]"
            }`}
          >
            <span>{tab.label}</span>
            <Badge variant={tab.badge}>{tab.items.length}</Badge>
          </button>
        ))}
      </div>

      {/* Recommendation Cards */}
      {activeItems.length === 0 ? (
        <div className="glass-card p-10 text-center space-y-3">
          <p className="font-display text-lg font-semibold text-[#F8FAFC]">
            No institutions fell into this category for your current profile
          </p>
          <p className="text-sm text-[#94A3B8]">
            Check the other category tabs or adjust your budget, major, or
            academic inputs.
          </p>
          <Button
            type="button"
            variant="secondary"
            onClick={() => setActiveTab("best")}
          >
            View Best Matches
          </Button>
        </div>
      ) : (
        <div className="space-y-5">
          {activeItems.map((rec, index) => {
            const u = rec.university;
            const saved = isSaved(u.slug);
            const compared = isCompared(u.slug);
            return (
              <article key={u.slug} className="glass-card p-5 sm:p-6 space-y-5">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[#22D3EE]/15 text-xs font-bold text-[#22D3EE]">
                        #{index + 1}
                      </span>
                      <Badge variant="cyan">
                        {formatInstitutionTypeShort(u.institutionType)}
                      </Badge>
                      <Badge variant="slate">
                        {u.city}, TX · {u.region}
                      </Badge>
                      {rec.distanceMiles !== null && (
                        <Badge variant="blue">{rec.distanceMiles} mi away</Badge>
                      )}
                    </div>
                    <Link
                      href={`/universities/${u.slug}`}
                      className="block font-display text-xl font-bold text-[#F8FAFC] hover:text-[#22D3EE] transition-colors"
                    >
                      {u.name}
                    </Link>
                    <p className="text-xs text-[#94A3B8]">
                      {rec.costEstimateLabel}:{" "}
                      <strong className="text-[#22D3EE]">
                        {formatCurrency(rec.estimatedAnnualCost)}/yr
                      </strong>{" "}
                      · Acceptance:{" "}
                      <strong className="text-[#F8FAFC]">
                        {u.openAdmissions
                          ? "Open Admissions"
                          : formatPercent(u.metrics.acceptanceRate, 0)}
                      </strong>{" "}
                      · 6-Yr Grad:{" "}
                      <strong className="text-[#F8FAFC]">
                        {formatPercent(u.metrics.graduationRate6Yr, 0)}
                      </strong>
                    </p>
                  </div>

                  {/* Overall Score Pill + Actions */}
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="rounded-2xl border border-[#22D3EE]/40 bg-[#0B1221] px-4 py-2 text-center">
                      <span className="font-display text-2xl font-extrabold text-[#22D3EE]">
                        {rec.overallScore}
                      </span>
                      <span className="text-xs text-[#94A3B8]">/100 Fit</span>
                    </div>
                    <Button
                      type="button"
                      variant={saved ? "primary" : "secondary"}
                      size="sm"
                      onClick={() => toggleSaved(u.slug)}
                    >
                      {saved ? (
                        <BookmarkCheck className="h-4 w-4" />
                      ) : (
                        <Bookmark className="h-4 w-4" />
                      )}
                      {saved ? "Saved" : "Save"}
                    </Button>
                    <Button
                      type="button"
                      variant={compared ? "primary" : "outline"}
                      size="sm"
                      onClick={() => toggleCompare(u.slug)}
                    >
                      <Scale className="h-4 w-4" />
                      {compared ? "Comparing" : "Compare"}
                    </Button>
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/universities/${u.slug}`}>
                        Profile <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </Button>
                  </div>
                </div>

                {/* Factor Score Bars */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                  {rec.factors.map((f) => (
                    <div
                      key={f.key}
                      className="rounded-xl border border-slate-800 bg-[#0B1221] p-2.5 space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-[#94A3B8] truncate">
                          {f.label}
                        </span>
                        <span className="font-bold text-[#F8FAFC]">
                          {f.rawScore}
                        </span>
                      </div>
                      <ProgressBar value={f.rawScore} />
                    </div>
                  ))}
                </div>

                {/* Reasons, Tradeoffs, Missing Data */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3.5 space-y-1.5">
                    <p className="text-xs font-semibold text-emerald-300 flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Why It Fits You
                    </p>
                    <ul className="space-y-1 text-xs text-slate-300">
                      {rec.reasons.map((r, i) => (
                        <li key={i}>• {r}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-slate-700/60 bg-[#0B1221] p-3.5 space-y-1.5">
                    <p className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      Tradeoffs & Data Notes
                    </p>
                    {rec.tradeoffs.length === 0 &&
                    rec.missingDataNotes.length === 0 ? (
                      <p className="text-xs text-[#94A3B8]">
                        No major tradeoffs identified across available IPEDS
                        factors.
                      </p>
                    ) : (
                      <ul className="space-y-1 text-xs text-[#94A3B8]">
                        {rec.tradeoffs.map((t, i) => (
                          <li key={`t-${i}`}>• {t}</li>
                        ))}
                        {rec.missingDataNotes.map((n, i) => (
                          <li key={`m-${i}`} className="text-slate-400">
                            • Data note: {n}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
