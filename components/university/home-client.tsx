"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Sparkles,
  Scale,
  Award,
  ArrowRight,
  CheckCircle2,
  Compass,
  DollarSign,
  GraduationCap,
  Bot,
  BookOpen,
  ShieldCheck,
  MapPin,
} from "lucide-react";
import type { ScholarshipRecord, UniversityRecord } from "@/lib/types";
import {
  formatCurrency,
  formatInstitutionTypeShort,
  formatPercent,
} from "@/lib/utils";
import { HeroSearch } from "@/components/university/hero-search";
import { UniversityCard } from "@/components/university/university-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface HomeClientProps {
  featuredUniversities: UniversityRecord[];
  previewUniversities: UniversityRecord[];
  topMajors: Array<{ name: string; count: number }>;
  scholarships: ScholarshipRecord[];
  totalInstitutions: number;
  reportingYear: string;
}

const BUDGET_BANDS = [
  {
    label: "Under $10,000 / yr",
    subtitle: "Community colleges, technical institutes & ultra-value public options",
    href: "/universities?maxNetPrice=10000",
    accent: "from-emerald-500/20 to-teal-500/5 border-emerald-500/30",
    tag: "Lowest Net Price",
  },
  {
    label: "Under $15,000 / yr",
    subtitle: "High-value Texas public universities with strong state grant coverage",
    href: "/universities?maxNetPrice=15000",
    accent: "from-[#22D3EE]/20 to-sky-500/5 border-[#22D3EE]/30",
    tag: "Best Value",
  },
  {
    label: "Under $25,000 / yr",
    subtitle: "Flagship Texas public campuses & generous need-aid private universities",
    href: "/universities?maxNetPrice=25000",
    accent: "from-[#60A5FA]/20 to-indigo-500/5 border-[#60A5FA]/30",
    tag: "Flagship Range",
  },
  {
    label: "All Aid & Scholarship Pathways",
    subtitle: "Explore merit awards, TEXAS Grant, Rice Investment & full-tuition commitments",
    href: "/scholarships",
    accent: "from-[#8B5CF6]/20 to-purple-500/5 border-[#8B5CF6]/30",
    tag: "Verified Aid",
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    phase: "DISCOVER",
    title: "Explore Verified Texas Institutions",
    description:
      "Filter Texas public universities, private colleges, community colleges, and technical institutes using official IPEDS tuition, net price, graduation rates, and ZIP distance.",
    icon: Compass,
  },
  {
    step: "02",
    phase: "COMPARE",
    title: "Benchmark Fit & True Net Costs",
    description:
      "Run our explainable weighted Matchmaker and compare up to 4 campuses side-by-side with interactive charts, income-bracket net prices, and career earnings.",
    icon: Scale,
  },
  {
    step: "03",
    phase: "DECIDE",
    title: "Track Deadlines, Aid & Applications",
    description:
      "Consult our grounded AI Advisor, shortlist verified Texas scholarships, and manage ApplyTexas/Common App milestones from your private Student Dashboard.",
    icon: CheckCircle2,
  },
];

export function HomeClient({
  featuredUniversities,
  previewUniversities,
  topMajors,
  scholarships,
  totalInstitutions,
  reportingYear,
}: HomeClientProps) {
  return (
    <div className="bg-hero-mesh">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden border-b border-slate-800/70 bg-grid-pattern">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-7 space-y-6"
            >
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#22D3EE]/30 bg-[#172033]/80 px-3.5 py-1.5 text-xs font-medium text-[#22D3EE]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>
                  Authoritative Texas Higher Ed Intelligence · {totalInstitutions}{" "}
                  Verified Institutions
                </span>
              </div>

              <h1 className="font-display text-4xl font-extrabold tracking-tight text-[#F8FAFC] sm:text-5xl lg:text-6xl leading-[1.08]">
                Your Future Starts with the{" "}
                <span className="text-gradient-brand">Right University.</span>
              </h1>

              <p className="max-w-2xl text-base sm:text-lg leading-relaxed text-[#94A3B8]">
                Discover, compare, and choose among Texas public universities,
                private colleges, community colleges, and technical institutes —
                powered by verified U.S. Department of Education College
                Scorecard, IPEDS, and THECB data.
              </p>

              <HeroSearch />

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs text-[#94A3B8]">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  Zero fabricated statistics
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#22D3EE]" />
                  Explainable deterministic fit scores
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <GraduationCap className="h-4 w-4 text-[#8B5CF6]" />
                  Source: {reportingYear}
                </span>
              </div>
            </motion.div>

            {/* Animated Preview Stack */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.1 }}
              className="lg:col-span-5 space-y-3.5"
            >
              {previewUniversities.slice(0, 3).map((u, idx) => (
                <motion.div
                  key={u.slug}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: 0.15 + idx * 0.1 }}
                  whileHover={{ y: -3 }}
                >
                  <Link
                    href={`/universities/${u.slug}`}
                    className="glass-card block p-4 sm:p-5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant={idx === 0 ? "cyan" : idx === 1 ? "violet" : "blue"}>
                            {formatInstitutionTypeShort(u.institutionType)}
                          </Badge>
                          <span className="text-[11px] text-[#94A3B8] flex items-center gap-1">
                            <MapPin className="h-3 w-3 text-[#60A5FA]" />
                            {u.city}, TX
                          </span>
                        </div>
                        <h2 className="font-display text-base font-bold text-[#F8FAFC] truncate">
                          {u.name}
                        </h2>
                      </div>
                      <ArrowRight className="h-4 w-4 text-[#94A3B8] shrink-0 mt-1" />
                    </div>
                    <div className="mt-3.5 grid grid-cols-3 gap-2.5 text-xs">
                      <div className="rounded-xl bg-[#0B1221] p-2.5 border border-slate-800/80">
                        <span className="block text-[10px] text-[#94A3B8]">
                          In-State Tuition
                        </span>
                        <span className="font-semibold text-[#F8FAFC]">
                          {formatCurrency(u.costs.tuitionInState)}
                        </span>
                      </div>
                      <div className="rounded-xl bg-[#0B1221] p-2.5 border border-slate-800/80">
                        <span className="block text-[10px] text-[#94A3B8]">
                          Avg. Net Price
                        </span>
                        <span className="font-semibold text-[#22D3EE]">
                          {formatCurrency(u.costs.avgNetPriceOverall)}
                        </span>
                      </div>
                      <div className="rounded-xl bg-[#0B1221] p-2.5 border border-slate-800/80">
                        <span className="block text-[10px] text-[#94A3B8]">
                          6-Yr Grad Rate
                        </span>
                        <span className="font-semibold text-emerald-300">
                          {formatPercent(u.metrics.graduationRate6Yr, 0)}
                        </span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. FEATURED TEXAS UNIVERSITIES */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <Badge variant="cyan" className="mb-2">
              Verified IPEDS Directory
            </Badge>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F8FAFC]">
              Featured Texas Institutions
            </h2>
            <p className="mt-1 text-sm text-[#94A3B8]">
              Flagship public research universities, top private colleges,
              community college districts, and technical campuses.
            </p>
          </div>
          <Button asChild variant="outline" size="md">
            <Link href="/universities">
              Explore All {totalInstitutions} Institutions
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {featuredUniversities.slice(0, 6).map((u) => (
            <UniversityCard key={u.slug} university={u} />
          ))}
        </div>
      </section>

      {/* 3. EXPLORE BY MAJOR & BUDGET */}
      <section className="border-y border-slate-800/70 bg-[#0B1221]/60">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-14">
          {/* Explore by Major */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
              <div>
                <Badge variant="violet" className="mb-2">
                  IPEDS CIP Programs
                </Badge>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F8FAFC]">
                  Explore by Academic Major
                </h2>
              </div>
              <Link
                href="/universities"
                className="text-sm font-medium text-[#22D3EE] hover:underline inline-flex items-center gap-1"
              >
                Filter all majors <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {topMajors.slice(0, 8).map((m) => (
                <Link
                  key={m.name}
                  href={`/universities?majors=${encodeURIComponent(m.name)}`}
                  className="glass-card p-4 flex items-center justify-between gap-2 group"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#F8FAFC] group-hover:text-[#22D3EE] transition-colors truncate">
                      {m.name}
                    </p>
                    <p className="text-xs text-[#94A3B8] mt-0.5">
                      {m.count} Texas campuses
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[#94A3B8] group-hover:text-[#22D3EE] shrink-0" />
                </Link>
              ))}
            </div>
          </div>

          {/* Explore by Budget */}
          <div>
            <div className="mb-6">
              <Badge variant="emerald" className="mb-2">
                Affordability First
              </Badge>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F8FAFC]">
                Explore by Annual Budget
              </h2>
              <p className="mt-1 text-sm text-[#94A3B8]">
                Compare sticker tuition against real IPEDS Average Net Price
                after grants and scholarships.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {BUDGET_BANDS.map((band) => (
                <Link
                  key={band.label}
                  href={band.href}
                  className={`rounded-[18px] border bg-gradient-to-br p-5 transition-transform hover:-translate-y-0.5 ${band.accent}`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <DollarSign className="h-5 w-5 text-[#F8FAFC]" />
                    <span className="rounded-full bg-[#080D18]/70 px-2.5 py-0.5 text-[11px] font-medium text-[#F8FAFC]">
                      {band.tag}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#F8FAFC]">
                    {band.label}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#94A3B8]">
                    {band.subtitle}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. PERSONALIZED MATCHING + COMPARISON + AI ADVISOR FEATURE SHOWCASE */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="glass-card p-6 sm:p-7 flex flex-col justify-between">
            <div>
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#22D3EE]/15 text-[#22D3EE] mb-4">
                <Sparkles className="h-5 w-5" />
              </div>
              <h3 className="font-display text-xl font-bold text-[#F8FAFC]">
                Explainable AI Matchmaker
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
                Weighted deterministic scoring across Program Fit (25%),
                Affordability (25%), Academic Alignment (20%), Outcomes (15%),
                Location (10%), and Campus Environment (5%) — with customizable
                sliders and transparent tradeoffs.
              </p>
            </div>
            <Button asChild variant="primary" size="md" className="mt-6 w-full">
              <Link href="/find-my-match">
                Start Match Questionnaire
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="glass-card p-6 sm:p-7 flex flex-col justify-between">
            <div>
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#8B5CF6]/15 text-[#C4B5FD] mb-4">
                <Scale className="h-5 w-5" />
              </div>
              <h3 className="font-display text-xl font-bold text-[#F8FAFC]">
                Side-by-Side Comparison
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
                Compare up to 4 Texas campuses across tuition, income-based net
                price, graduation rates, median 10-year earnings, and class
                ratios with interactive charts and privacy-safe share links.
              </p>
            </div>
            <Button asChild variant="secondary" size="md" className="mt-6 w-full">
              <Link href="/compare">
                Open Comparison Tool
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="glass-card p-6 sm:p-7 flex flex-col justify-between">
            <div>
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#60A5FA]/15 text-[#93C5FD] mb-4">
                <Bot className="h-5 w-5" />
              </div>
              <h3 className="font-display text-xl font-bold text-[#F8FAFC]">
                Grounded AI College Advisor
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
                Ask questions about Texas majors, Top 10% automatic admission,
                FAFSA/TASFA deadlines, and affordability — strictly grounded in
                verified IPEDS records with official source links.
              </p>
            </div>
            <Button asChild variant="secondary" size="md" className="mt-6 w-full">
              <Link href="/advisor">
                Ask the Advisor
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* 5. HOW IT WORKS: DISCOVER -> COMPARE -> DECIDE */}
      <section className="border-y border-slate-800/70 bg-[#0B1221]/60">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <Badge variant="cyan" className="mb-2">
              DISCOVER → COMPARE → DECIDE
            </Badge>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F8FAFC]">
              How Texas EduPath Works
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {HOW_IT_WORKS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="glass-card p-6 relative">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-bold tracking-widest text-[#22D3EE]">
                      {item.step} · {item.phase}
                    </span>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#172033] border border-slate-700/70 text-[#60A5FA]">
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#F8FAFC]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. SCHOLARSHIPS & STUDENT RESOURCES */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <Badge variant="amber" className="mb-2">
                  Verified Texas Aid
                </Badge>
                <h2 className="font-display text-2xl font-bold text-[#F8FAFC]">
                  Featured Texas Grants & Scholarships
                </h2>
              </div>
              <Button asChild variant="outline" size="sm">
                <Link href="/scholarships">View All</Link>
              </Button>
            </div>
            <div className="space-y-3">
              {scholarships.slice(0, 4).map((s) => (
                <a
                  key={s.id}
                  href={s.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass-card block p-4 group"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-[#F8FAFC] group-hover:text-[#22D3EE] transition-colors">
                        {s.name}
                      </p>
                      <p className="text-xs text-[#94A3B8] mt-0.5">
                        {s.provider} · {s.deadline}
                      </p>
                      <p className="text-xs font-medium text-emerald-300 mt-1.5">
                        {s.amountDisplay}
                      </p>
                    </div>
                    <Award className="h-4 w-4 text-amber-400 shrink-0 mt-1" />
                  </div>
                </a>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="glass-card h-full p-6 sm:p-7 flex flex-col justify-between bg-gradient-to-br from-[#172033] via-[#111827] to-[#0B1221]">
              <div className="space-y-4">
                <Badge variant="blue">Student Resources</Badge>
                <h2 className="font-display text-2xl font-bold text-[#F8FAFC]">
                  Texas Admissions & Financial Aid Playbook
                </h2>
                <p className="text-sm leading-relaxed text-[#94A3B8]">
                  Navigate Texas-specific college pathways without guesswork:
                </p>
                <ul className="space-y-2.5 text-sm text-slate-300">
                  <li className="flex items-start gap-2">
                    <BookOpen className="h-4 w-4 text-[#22D3EE] shrink-0 mt-0.5" />
                    Texas Top 10% Automatic Admission Law & UT Austin statutory
                    rules
                  </li>
                  <li className="flex items-start gap-2">
                    <BookOpen className="h-4 w-4 text-[#8B5CF6] shrink-0 mt-0.5" />
                    ApplyTexas vs. Common App checklist & essay timelines
                  </li>
                  <li className="flex items-start gap-2">
                    <BookOpen className="h-4 w-4 text-[#60A5FA] shrink-0 mt-0.5" />
                    FAFSA / TASFA Texas Priority Deadline (January 15)
                  </li>
                  <li className="flex items-start gap-2">
                    <BookOpen className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                    2+2 Community College Transfer & 42-hour Texas Core
                    Curriculum
                  </li>
                </ul>
              </div>

              <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
                <Button asChild variant="primary" size="md" className="flex-1">
                  <Link href="/admissions-guide">
                    Read Admissions Guide
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="md">
                  <Link href="/dashboard">My Dashboard</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
