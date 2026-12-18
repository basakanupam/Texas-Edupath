import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  BookOpen,
  ExternalLink,
  CheckCircle2,
  Calendar,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import {
  TEXAS_ADMISSIONS_GUIDE,
  TEXAS_ADMISSIONS_TIMELINE,
} from "@/lib/data/admissions-guide";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Texas Admissions Guide & Timeline",
  description:
    "Official playbook for Texas high school students: Top 10% Automatic Admission Law, ApplyTexas vs Common App, FAFSA & TASFA January 15 priority deadline, TSIA2, and 2+2 community college transfer.",
};

export default function AdmissionsGuidePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-12">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <Badge variant="blue" className="mb-2">
            <BookOpen className="h-3.5 w-3.5" />
            Texas Higher Education Playbook
          </Badge>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#F8FAFC]">
            Texas College Admissions Guide
          </h1>
          <p className="mt-1.5 text-sm text-[#94A3B8] max-w-2xl">
            Everything Texas students and families need to know about automatic
            admission rules, ApplyTexas, FAFSA/TASFA priority aid, TSIA2, and
            affordable community college transfer routes.
          </p>
        </div>

        <Button asChild variant="primary" size="md">
          <Link href="/find-my-match">
            <Sparkles className="h-4 w-4" />
            Find My Texas Match
          </Link>
        </Button>
      </div>

      {/* Core Playbook Sections */}
      <section className="space-y-5">
        {TEXAS_ADMISSIONS_GUIDE.map((section) => (
          <article key={section.id} className="glass-card p-6 sm:p-7 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge variant="cyan">{section.badge}</Badge>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#F8FAFC]">
              {section.title}
            </h2>
            <p className="text-sm leading-relaxed text-slate-300">
              {section.summary}
            </p>
            <ul className="space-y-2.5">
              {section.keyPoints.map((pt, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-sm text-slate-300"
                >
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-2.5 pt-2 border-t border-slate-800/80">
              {section.officialLinks.map((lnk) => (
                <a
                  key={lnk.url}
                  href={lnk.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#0B1221] px-3.5 py-2 text-xs font-medium text-[#22D3EE] hover:border-[#22D3EE]/60 transition-colors"
                >
                  {lnk.label}
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ))}
            </div>
          </article>
        ))}
      </section>

      {/* Grade-by-Grade Timeline */}
      <section className="space-y-6">
        <div>
          <Badge variant="violet" className="mb-2">
            <Calendar className="h-3.5 w-3.5" />
            9th–12th Grade Roadmap
          </Badge>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F8FAFC]">
            Texas College Planning Timeline
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {TEXAS_ADMISSIONS_TIMELINE.map((step, i) => (
            <div key={i} className="glass-card p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="cyan">{step.grade}</Badge>
                <span className="text-[11px] font-medium text-[#94A3B8]">
                  {step.window}
                </span>
              </div>
              <h3 className="font-display text-base font-bold text-[#F8FAFC]">
                {step.title}
              </h3>
              <ul className="space-y-2 text-xs text-slate-300">
                {step.actions.map((a, idx) => (
                  <li key={idx} className="leading-relaxed">
                    • {a}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="glass-panel rounded-[22px] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#F8FAFC]">
            Have a specific Texas admissions question?
          </h2>
          <p className="text-sm text-[#94A3B8] mt-1">
            Ask our Grounded AI Advisor or track your personal deadlines in your
            Student Dashboard.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Button asChild variant="primary" size="md">
            <Link href="/advisor">
              Ask AI Advisor <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button asChild variant="secondary" size="md">
            <Link href="/dashboard">Open Dashboard</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
