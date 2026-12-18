"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  GraduationCap,
  Briefcase,
  DollarSign,
  MapPin,
  Sliders,
  RotateCcw,
} from "lucide-react";
import type { InstitutionType, PriorityWeights } from "@/lib/types";
import { TEXAS_REGIONS } from "@/lib/data/texas-geo";
import {
  DEFAULT_PRIORITY_WEIGHTS,
  normalizeWeights,
} from "@/lib/matching/scoring-engine";
import { useStudentStore } from "@/components/providers/student-store";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input, ProgressBar, Select } from "@/components/ui/card";

const STEPS = [
  { id: 1, title: "Academic Profile", icon: GraduationCap },
  { id: 2, title: "Majors & Careers", icon: Briefcase },
  { id: 3, title: "Budget & Aid", icon: DollarSign },
  { id: 4, title: "Location & Campus", icon: MapPin },
  { id: 5, title: "Priority Weights", icon: Sliders },
];

const CAREER_INTERESTS = [
  "Software & AI Engineering",
  "Medicine & Healthcare",
  "Finance & Business Leadership",
  "Aerospace & Energy Engineering",
  "Education & Public Service",
  "Law & Policy",
  "Creative Media & Design",
  "Skilled Trades & Aviation",
  "Scientific Research",
  "Entrepreneurship",
];

const TEXAS_CITIES = [
  "Austin",
  "Houston",
  "Dallas",
  "San Antonio",
  "Fort Worth",
  "College Station",
  "Richardson",
  "Lubbock",
  "Denton",
  "San Marcos",
  "El Paso",
  "Waco",
  "Arlington",
  "Corpus Christi",
];

const INST_TYPES: Array<{ value: InstitutionType; label: string }> = [
  { value: "PUBLIC_UNIVERSITY", label: "Public 4-Year University" },
  { value: "PRIVATE_NONPROFIT_UNIVERSITY", label: "Private Nonprofit University" },
  { value: "COMMUNITY_COLLEGE", label: "Community College (2-Yr / Transfer)" },
  { value: "TECHNICAL_COLLEGE", label: "Technical & Career College" },
];

const WEIGHT_META: Array<{
  key: keyof PriorityWeights;
  label: string;
  desc: string;
}> = [
  {
    key: "programFit",
    label: "Academic Program Fit",
    desc: "Alignment with your preferred majors and conferred degree share",
  },
  {
    key: "affordability",
    label: "Affordability & Net Cost",
    desc: "How well estimated annual cost / IPEDS net price fits your budget",
  },
  {
    key: "academicAlignment",
    label: "Academic Profile Alignment",
    desc: "Alignment with historical selectivity, SAT/ACT midpoints & Texas Top 10%",
  },
  {
    key: "outcomes",
    label: "Graduation & Career Outcomes",
    desc: "6-year graduation rate, retention rate, and 10-year median earnings",
  },
  {
    key: "location",
    label: "Texas Location & Distance",
    desc: "Preferred Texas regions, cities, and distance from your ZIP code",
  },
  {
    key: "campusEnvironment",
    label: "Campus Environment & Size",
    desc: "Institution type, campus size, urban/suburban setting, and housing",
  },
];

export function MatchmakerWizard({
  availableMajors,
}: {
  availableMajors: Array<{ name: string; count: number }>;
}) {
  const router = useRouter();
  const { profile, setProfile, markMatchCompleted } = useStudentStore();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  const normalizedWeights = normalizeWeights(profile.weights);

  const toggleList = <T extends string>(
    field:
      | "preferredMajors"
      | "careerInterests"
      | "preferredCities"
      | "preferredRegions"
      | "campusSizes"
      | "institutionTypes",
    val: T
  ) => {
    const current = profile[field] as T[];
    const next = current.includes(val)
      ? current.filter((x) => x !== val)
      : [...current, val];
    setProfile({ ...profile, [field]: next });
  };

  const handleComplete = async () => {
    setSubmitting(true);
    try {
      // Validate server-side via /api/match before routing
      await fetch("/api/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      markMatchCompleted();
      router.push("/my-matches");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div className="text-center space-y-2">
        <Badge variant="cyan">
          <Sparkles className="h-3.5 w-3.5" />
          Deterministic Explainable Matchmaker
        </Badge>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#F8FAFC]">
          Find Your Texas University Match
        </h1>
        <p className="text-sm text-[#94A3B8] max-w-2xl mx-auto">
          Answer 5 quick steps to generate ranked, explainable Texas
          recommendations with transparent cost estimates, reasons, and
          tradeoffs.
        </p>
      </div>

      {/* Stepper Header */}
      <div className="glass-panel rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between text-xs text-[#94A3B8]">
          <span>
            Step <strong className="text-[#F8FAFC]">{step}</strong> of{" "}
            {STEPS.length}:{" "}
            <span className="text-[#22D3EE] font-medium">
              {STEPS[step - 1].title}
            </span>
          </span>
          <span>{Math.round((step / STEPS.length) * 100)}% complete</span>
        </div>
        <ProgressBar
          value={(step / STEPS.length) * 100}
          label="Matchmaker progress"
        />
        <div className="grid grid-cols-5 gap-1.5 pt-1">
          {STEPS.map((s) => {
            const Icon = s.icon;
            const active = s.id === step;
            const done = s.id < step;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setStep(s.id)}
                className={`flex items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-[#22D3EE]/15 text-[#22D3EE] border border-[#22D3EE]/40"
                    : done
                      ? "bg-[#172033] text-[#F8FAFC] border border-slate-700/70"
                      : "bg-[#0B1221] text-[#94A3B8] border border-slate-800"
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline truncate">{s.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step Body */}
      <div className="glass-card p-6 sm:p-8 min-h-[380px]">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              <div>
                <h2 className="font-display text-xl font-bold text-[#F8FAFC]">
                  Academic Profile (Private & Optional)
                </h2>
                <p className="text-xs text-[#94A3B8] mt-1">
                  All academic inputs are optional. Your GPA, test scores, and
                  class rank are never exposed publicly or included in shared
                  links.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                    Current Grade Level
                  </label>
                  <Select
                    value={profile.gradeLevel}
                    onChange={(e) =>
                      setProfile({ ...profile, gradeLevel: e.target.value })
                    }
                  >
                    <option value="9th Grade">9th Grade (Freshman)</option>
                    <option value="10th Grade">10th Grade (Sophomore)</option>
                    <option value="11th Grade">11th Grade (Junior)</option>
                    <option value="12th Grade">12th Grade (Senior)</option>
                    <option value="Community College Transfer">
                      Community College Transfer
                    </option>
                    <option value="Parent / Counselor">Parent / Counselor</option>
                  </Select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                    GPA Scale
                  </label>
                  <Select
                    value={profile.gpaScale}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        gpaScale: Number(e.target.value),
                      })
                    }
                  >
                    <option value={4.0}>4.0 Unweighted Scale</option>
                    <option value={5.0}>5.0 Weighted Scale</option>
                    <option value={6.0}>6.0 Texas District Weighted Scale</option>
                  </Select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                    Current GPA (Optional)
                  </label>
                  <Input
                    type="number"
                    step="0.05"
                    min="0"
                    max={profile.gpaScale}
                    placeholder={`e.g. ${(profile.gpaScale * 0.9).toFixed(2)}`}
                    value={profile.gpa ?? ""}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        gpa: e.target.value ? Number(e.target.value) : null,
                      })
                    }
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                    Class Rank Top % (Optional — for TX Top 10% Rule)
                  </label>
                  <Input
                    type="number"
                    min="1"
                    max="100"
                    placeholder="e.g. 8 for Top 8%"
                    value={profile.classRankPercentile ?? ""}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        classRankPercentile: e.target.value
                          ? Number(e.target.value)
                          : null,
                      })
                    }
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                    SAT Score (Optional, 400–1600)
                  </label>
                  <Input
                    type="number"
                    min="400"
                    max="1600"
                    step="10"
                    placeholder="e.g. 1280"
                    value={profile.satScore ?? ""}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        satScore: e.target.value
                          ? Number(e.target.value)
                          : null,
                      })
                    }
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                    ACT Composite Score (Optional, 1–36)
                  </label>
                  <Input
                    type="number"
                    min="1"
                    max="36"
                    placeholder="e.g. 27"
                    value={profile.actScore ?? ""}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        actScore: e.target.value
                          ? Number(e.target.value)
                          : null,
                      })
                    }
                  />
                </div>
              </div>

              <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3.5 flex items-start gap-2.5 text-xs text-emerald-200">
                <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5 text-emerald-400" />
                <span>
                  Privacy Promise: Your academic profile stays private on your
                  device/authenticated session. Match scores measure preference
                  alignment and are never an admission guarantee.
                </span>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              <div>
                <h2 className="font-display text-xl font-bold text-[#F8FAFC]">
                  Preferred Majors & Career Interests
                </h2>
                <p className="text-xs text-[#94A3B8] mt-1">
                  Pick up to 5 academic areas (matched against IPEDS conferred
                  degree programs).
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#22D3EE] mb-2.5">
                  Academic Majors ({profile.preferredMajors.length} selected)
                </p>
                <div className="flex flex-wrap gap-2">
                  {availableMajors.slice(0, 20).map((m) => {
                    const active = profile.preferredMajors.includes(m.name);
                    return (
                      <button
                        key={m.name}
                        type="button"
                        onClick={() => toggleList("preferredMajors", m.name)}
                        className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? "border-[#22D3EE] bg-[#22D3EE]/15 text-[#22D3EE]"
                            : "border-slate-700/80 bg-[#0B1221] text-slate-300 hover:border-slate-500"
                        }`}
                      >
                        {m.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-slate-800 pt-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#8B5CF6] mb-2.5">
                  Career Directions (Optional)
                </p>
                <div className="flex flex-wrap gap-2">
                  {CAREER_INTERESTS.map((c) => {
                    const active = profile.careerInterests.includes(c);
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => toggleList("careerInterests", c)}
                        className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? "border-[#8B5CF6] bg-[#8B5CF6]/15 text-[#C4B5FD]"
                            : "border-slate-700/80 bg-[#0B1221] text-slate-300 hover:border-slate-500"
                        }`}
                      >
                        {c}
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              <div>
                <h2 className="font-display text-xl font-bold text-[#F8FAFC]">
                  Budget, Residency & Financial Aid
                </h2>
                <p className="text-xs text-[#94A3B8] mt-1">
                  We evaluate affordability using official IPEDS Average Net
                  Price (when seeking aid) or official Total Cost of Attendance.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2 rounded-2xl border border-slate-800 bg-[#0B1221] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-medium text-[#94A3B8]">
                      Target Annual Total-Cost Budget (USD / Year)
                    </label>
                    <span className="font-display text-lg font-bold text-[#22D3EE]">
                      {profile.annualBudget
                        ? `$${profile.annualBudget.toLocaleString("en-US")}/yr`
                        : "Flexible"}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={5000}
                    max={75000}
                    step={2500}
                    value={profile.annualBudget ?? 25000}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        annualBudget: Number(e.target.value),
                      })
                    }
                    className="w-full accent-[#22D3EE]"
                  />
                  <div className="flex justify-between text-[11px] text-[#94A3B8]">
                    <span>$5,000 (Community/Commuter)</span>
                    <span>$25,000 (Public 4-Yr)</span>
                    <span>$75,000+</span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                    Texas Residency Status
                  </label>
                  <Select
                    value={profile.texasResident ? "yes" : "no"}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        texasResident: e.target.value === "yes",
                      })
                    }
                  >
                    <option value="yes">Texas Resident (In-State Tuition)</option>
                    <option value="no">Out-of-State / Non-Resident</option>
                  </Select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                    Planning to Apply for Financial Aid (FAFSA / TASFA)?
                  </label>
                  <Select
                    value={profile.needsFinancialAid ? "yes" : "no"}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        needsFinancialAid: e.target.value === "yes",
                      })
                    }
                  >
                    <option value="yes">
                      Yes — Use IPEDS Average Net Price when available
                    </option>
                    <option value="no">
                      No — Evaluate using Sticker Total Cost of Attendance
                    </option>
                  </Select>
                </div>

                {profile.needsFinancialAid && (
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                      Optional Family Income Bracket (Matches Federal IPEDS Net
                      Price Tier)
                    </label>
                    <Select
                      value={profile.familyIncomeBracket}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          familyIncomeBracket: e.target
                            .value as typeof profile.familyIncomeBracket,
                        })
                      }
                    >
                      <option value="unspecified">
                        Prefer not to say (Use Overall Average Net Price)
                      </option>
                      <option value="0_30k">$0 – $30,000</option>
                      <option value="30_48k">$30,001 – $48,000</option>
                      <option value="48_75k">$48,001 – $75,000</option>
                      <option value="75_110k">$75,001 – $110,000</option>
                      <option value="110k_plus">$110,001+</option>
                    </Select>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              <div>
                <h2 className="font-display text-xl font-bold text-[#F8FAFC]">
                  Location, Distance & Campus Experience
                </h2>
                <p className="text-xs text-[#94A3B8] mt-1">
                  Leave any section empty if you are open to all Texas options.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                    Your Texas ZIP Code (Optional)
                  </label>
                  <Input
                    type="text"
                    maxLength={5}
                    placeholder="e.g. 75201"
                    value={profile.studentZip}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        studentZip: e.target.value.replace(/[^0-9]/g, ""),
                      })
                    }
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                    Max Distance (Miles)
                  </label>
                  <Input
                    type="number"
                    min={15}
                    max={800}
                    placeholder="e.g. 200"
                    value={profile.maxDistanceMiles ?? ""}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        maxDistanceMiles: e.target.value
                          ? Number(e.target.value)
                          : null,
                      })
                    }
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
                    Housing Preference
                  </label>
                  <Select
                    value={profile.housingPreference}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        housingPreference: e.target
                          .value as typeof profile.housingPreference,
                      })
                    }
                  >
                    <option value="Flexible">Flexible</option>
                    <option value="On-Campus">On-Campus Dorms</option>
                    <option value="Off-Campus">Off-Campus</option>
                    <option value="Commuter">Commuter / Home</option>
                  </Select>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#22D3EE] mb-2">
                  Preferred Texas Regions
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {TEXAS_REGIONS.map((r) => {
                    const active = profile.preferredRegions.includes(r);
                    return (
                      <button
                        key={r}
                        type="button"
                        onClick={() => toggleList("preferredRegions", r)}
                        className={`rounded-xl border px-3 py-1.5 text-xs cursor-pointer transition-colors ${
                          active
                            ? "border-[#22D3EE] bg-[#22D3EE]/15 text-[#22D3EE]"
                            : "border-slate-700 bg-[#0B1221] text-slate-300"
                        }`}
                      >
                        {r}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#60A5FA] mb-2">
                  Preferred Cities
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {TEXAS_CITIES.map((c) => {
                    const active = profile.preferredCities.includes(c);
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => toggleList("preferredCities", c)}
                        className={`rounded-xl border px-3 py-1.5 text-xs cursor-pointer transition-colors ${
                          active
                            ? "border-[#60A5FA] bg-[#60A5FA]/15 text-[#93C5FD]"
                            : "border-slate-700 bg-[#0B1221] text-slate-300"
                        }`}
                      >
                        {c}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#8B5CF6] mb-2">
                    Institution Types
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {INST_TYPES.map((it) => {
                      const active = profile.institutionTypes.includes(it.value);
                      return (
                        <button
                          key={it.value}
                          type="button"
                          onClick={() =>
                            toggleList("institutionTypes", it.value)
                          }
                          className={`rounded-xl border px-2.5 py-1.5 text-xs cursor-pointer transition-colors ${
                            active
                              ? "border-[#8B5CF6] bg-[#8B5CF6]/15 text-[#C4B5FD]"
                              : "border-slate-700 bg-[#0B1221] text-slate-300"
                          }`}
                        >
                          {it.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-2">
                    Campus Size
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {["Small", "Medium", "Large", "Very Large"].map((sz) => {
                      const active = profile.campusSizes.includes(sz);
                      return (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => toggleList("campusSizes", sz)}
                          className={`rounded-xl border px-3 py-1.5 text-xs cursor-pointer transition-colors ${
                            active
                              ? "border-emerald-400 bg-emerald-500/15 text-emerald-300"
                              : "border-slate-700 bg-[#0B1221] text-slate-300"
                          }`}
                        >
                          {sz}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {step === 5 && (
            <motion.div
              key="step5"
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#F8FAFC]">
                    Customize Your Priority Weights
                  </h2>
                  <p className="text-xs text-[#94A3B8] mt-1">
                    Weights are automatically normalized to 100% for transparent
                    deterministic scoring.
                  </p>
                </div>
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
                  Default Weights
                </Button>
              </div>

              <div className="space-y-4">
                {WEIGHT_META.map((item) => {
                  const pct = Math.round(normalizedWeights[item.key] * 100);
                  return (
                    <div
                      key={item.key}
                      className="rounded-xl border border-slate-800 bg-[#0B1221] p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-[#F8FAFC]">
                            {item.label}
                          </p>
                          <p className="text-[11px] text-[#94A3B8]">
                            {item.desc}
                          </p>
                        </div>
                        <span className="font-display text-base font-bold text-[#22D3EE] shrink-0">
                          {pct}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={50}
                        step={5}
                        value={profile.weights[item.key]}
                        onChange={(e) =>
                          setProfile({
                            ...profile,
                            weights: {
                              ...profile.weights,
                              [item.key]: Number(e.target.value),
                            },
                          })
                        }
                        aria-label={`${item.label} priority weight`}
                        className="w-full accent-[#22D3EE]"
                      />
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navigation Footer */}
        <div className="mt-8 flex items-center justify-between border-t border-slate-800 pt-5">
          <Button
            type="button"
            variant="secondary"
            size="md"
            disabled={step === 1}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
          >
            <ArrowLeft className="h-4 w-4" />
            Previous
          </Button>

          {step < STEPS.length ? (
            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={() => setStep((s) => Math.min(STEPS.length, s + 1))}
            >
              Next Step
              <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button
              type="button"
              variant="primary"
              size="lg"
              disabled={submitting}
              onClick={handleComplete}
            >
              <Sparkles className="h-4 w-4" />
              {submitting ? "Scoring Texas Campuses..." : "Generate My Matches"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
