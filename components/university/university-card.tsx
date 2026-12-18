"use client";

import React from "react";
import Link from "next/link";
import {
  Bookmark,
  BookmarkCheck,
  Scale,
  MapPin,
  ArrowUpRight,
  GraduationCap,
  Check,
} from "lucide-react";
import type { UniversityRecord } from "@/lib/types";
import {
  cn,
  formatCurrency,
  formatInstitutionTypeShort,
  formatPercent,
  getInitials,
} from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useStudentStore } from "@/components/providers/student-store";

interface UniversityCardProps {
  university: UniversityRecord & { distanceMiles?: number | null };
  residency?: "in_state" | "out_of_state";
  matchScore?: number;
  compact?: boolean;
}

const TYPE_GRADIENTS: Record<string, string> = {
  PUBLIC_UNIVERSITY: "from-[#22D3EE]/25 via-[#60A5FA]/20 to-[#172033]",
  PRIVATE_NONPROFIT_UNIVERSITY: "from-[#8B5CF6]/30 via-[#60A5FA]/20 to-[#172033]",
  COMMUNITY_COLLEGE: "from-emerald-500/25 via-[#22D3EE]/15 to-[#172033]",
  TECHNICAL_COLLEGE: "from-amber-500/25 via-[#60A5FA]/15 to-[#172033]",
  PRIVATE_FOR_PROFIT: "from-slate-600/25 via-slate-700/15 to-[#172033]",
};

export function UniversityCard({
  university,
  residency = "in_state",
  matchScore,
  compact = false,
}: UniversityCardProps) {
  const { isSaved, toggleSaved, isCompared, toggleCompare } = useStudentStore();
  const saved = isSaved(university.slug);
  const compared = isCompared(university.slug);

  const tuition =
    residency === "in_state"
      ? university.costs.tuitionInState
      : university.costs.tuitionOutOfState ?? university.costs.tuitionInState;

  const badgeVariant =
    university.institutionType === "PUBLIC_UNIVERSITY"
      ? "cyan"
      : university.institutionType === "PRIVATE_NONPROFIT_UNIVERSITY"
        ? "violet"
        : university.institutionType === "COMMUNITY_COLLEGE"
          ? "emerald"
          : "amber";

  return (
    <article className="glass-card group flex flex-col justify-between overflow-hidden">
      <div>
        {/* Subtle Gradient Header Strip */}
        <div
          className={cn(
            "relative flex items-start justify-between gap-3 border-b border-slate-800/70 bg-gradient-to-br p-5",
            TYPE_GRADIENTS[university.institutionType] ?? TYPE_GRADIENTS.PUBLIC_UNIVERSITY
          )}
        >
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-[#080D18]/80 font-display text-sm font-bold text-[#22D3EE] shadow-inner">
              {getInitials(university.name)}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 mb-1">
                <Badge variant={badgeVariant}>
                  {formatInstitutionTypeShort(university.institutionType)}
                </Badge>
                {university.isFeatured && (
                  <Badge variant="blue">Featured</Badge>
                )}
              </div>
              <Link
                href={`/universities/${university.slug}`}
                className="block font-display text-base font-semibold leading-snug text-[#F8FAFC] group-hover:text-[#22D3EE] transition-colors line-clamp-2"
              >
                {university.name}
              </Link>
              <p className="mt-1 flex items-center gap-1 text-xs text-[#94A3B8]">
                <MapPin className="h-3.5 w-3.5 text-[#60A5FA] shrink-0" />
                <span className="truncate">
                  {university.city}, TX · {university.region}
                </span>
                {university.distanceMiles !== undefined &&
                  university.distanceMiles !== null && (
                    <span className="text-[#22D3EE] font-medium shrink-0">
                      · {university.distanceMiles} mi
                    </span>
                  )}
              </p>
            </div>
          </div>

          {matchScore !== undefined && (
            <div className="shrink-0 rounded-2xl border border-[#22D3EE]/35 bg-[#080D18]/85 px-2.5 py-1.5 text-center">
              <span className="block text-base font-bold leading-none text-[#22D3EE]">
                {matchScore}
              </span>
              <span className="text-[10px] uppercase tracking-wider text-[#94A3B8]">
                Fit
              </span>
            </div>
          )}
        </div>

        {/* Core Verified Metrics Grid */}
        <div className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-[#0B1221]/80 border border-slate-800/80 p-3">
              <p className="text-[11px] font-medium text-[#94A3B8]">
                {residency === "in_state" ? "In-State Tuition" : "Out-of-State Tuition"}
              </p>
              <p className="mt-0.5 font-display text-sm font-semibold text-[#F8FAFC]">
                {formatCurrency(tuition)}
              </p>
            </div>
            <div className="rounded-xl bg-[#0B1221]/80 border border-slate-800/80 p-3">
              <p className="text-[11px] font-medium text-[#94A3B8]">
                Avg. Net Price
              </p>
              <p className="mt-0.5 font-display text-sm font-semibold text-[#22D3EE]">
                {formatCurrency(university.costs.avgNetPriceOverall)}
              </p>
            </div>
            <div className="rounded-xl bg-[#0B1221]/80 border border-slate-800/80 p-3">
              <p className="text-[11px] font-medium text-[#94A3B8]">
                Acceptance Rate
              </p>
              <p className="mt-0.5 font-display text-sm font-semibold text-[#F8FAFC]">
                {university.openAdmissions
                  ? "Open Admissions"
                  : formatPercent(university.metrics.acceptanceRate, 0)}
              </p>
            </div>
            <div className="rounded-xl bg-[#0B1221]/80 border border-slate-800/80 p-3">
              <p className="text-[11px] font-medium text-[#94A3B8]">
                6-Yr Graduation
              </p>
              <p className="mt-0.5 font-display text-sm font-semibold text-[#F8FAFC]">
                {formatPercent(university.metrics.graduationRate6Yr, 0)}
              </p>
            </div>
          </div>

          {/* Top Majors */}
          {!compact && university.programs.length > 0 && (
            <div>
              <p className="text-[11px] font-medium text-[#94A3B8] mb-1.5 flex items-center gap-1">
                <GraduationCap className="h-3.5 w-3.5 text-[#8B5CF6]" />
                Top Reported Programs
              </p>
              <div className="flex flex-wrap gap-1.5">
                {university.programs.slice(0, 3).map((p) => (
                  <span
                    key={p.cipCode}
                    className="rounded-lg border border-slate-700/60 bg-slate-900/70 px-2 py-0.5 text-[11px] text-slate-300"
                  >
                    {p.category}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Action Bar */}
      <div className="flex items-center justify-between gap-2 border-t border-slate-800/80 bg-[#0D1424]/70 px-4 py-3">
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant={saved ? "secondary" : "ghost"}
            size="sm"
            onClick={() => toggleSaved(university.slug)}
            aria-label={saved ? `Remove ${university.name} from saved` : `Save ${university.name}`}
            className={cn(saved && "border-[#22D3EE]/40 text-[#22D3EE]")}
          >
            {saved ? (
              <BookmarkCheck className="h-3.5 w-3.5" />
            ) : (
              <Bookmark className="h-3.5 w-3.5" />
            )}
            <span>{saved ? "Saved" : "Save"}</span>
          </Button>

          <Button
            type="button"
            variant={compared ? "secondary" : "ghost"}
            size="sm"
            onClick={() => toggleCompare(university.slug)}
            aria-label={
              compared
                ? `Remove ${university.name} from comparison`
                : `Compare ${university.name}`
            }
            className={cn(compared && "border-[#8B5CF6]/50 text-[#C4B5FD]")}
          >
            {compared ? (
              <Check className="h-3.5 w-3.5" />
            ) : (
              <Scale className="h-3.5 w-3.5" />
            )}
            <span>{compared ? "Comparing" : "Compare"}</span>
          </Button>
        </div>

        <Button asChild variant="outline" size="sm">
          <Link href={`/universities/${university.slug}`}>
            Details
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </Button>
      </div>
    </article>
  );
}
