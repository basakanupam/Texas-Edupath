"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Award,
  Search,
  ExternalLink,
  Calendar,
  CheckCircle2,
  RotateCcw,
} from "lucide-react";
import type { ScholarshipRecord } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/card";

const MONTHS = [
  { value: "", label: "All Deadlines" },
  { value: "1", label: "January (TX Priority)" },
  { value: "2", label: "February" },
  { value: "5", label: "May" },
  { value: "6", label: "June" },
  { value: "8", label: "August" },
  { value: "12", label: "December" },
];

export function ScholarshipsClient({
  scholarships,
}: {
  scholarships: ScholarshipRecord[];
}) {
  const [q, setQ] = useState("");
  const [scope, setScope] = useState("all");
  const [needOnly, setNeedOnly] = useState(false);
  const [meritOnly, setMeritOnly] = useState(false);
  const [texasOnly, setTexasOnly] = useState(false);
  const [deadlineMonth, setDeadlineMonth] = useState("");

  const filtered = useMemo(() => {
    const ql = q.trim().toLowerCase();
    return scholarships.filter((s) => {
      if (ql) {
        const hay =
          `${s.name} ${s.provider} ${s.universityName ?? ""} ${s.eligibilitySummary} ${s.amountDisplay}`.toLowerCase();
        if (!hay.includes(ql)) return false;
      }
      if (scope === "statewide" && s.universitySlug !== null) return false;
      if (scope === "institutional" && s.universitySlug === null) return false;
      if (needOnly && !s.financialNeedBased) return false;
      if (meritOnly && !s.meritBased) return false;
      if (texasOnly && !s.residencyRequired.toLowerCase().includes("texas"))
        return false;
      if (deadlineMonth && s.deadlineMonth !== Number(deadlineMonth))
        return false;
      return true;
    });
  }, [scholarships, q, scope, needOnly, meritOnly, texasOnly, deadlineMonth]);

  const reset = () => {
    setQ("");
    setScope("all");
    setNeedOnly(false);
    setMeritOnly(false);
    setTexasOnly(false);
    setDeadlineMonth("");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div>
        <Badge variant="amber" className="mb-2">
          <Award className="h-3.5 w-3.5" />
          Verified Texas State, Federal & Institutional Aid
        </Badge>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#F8FAFC]">
          Texas Scholarships & Grants Directory
        </h1>
        <p className="mt-1.5 text-sm text-[#94A3B8] max-w-3xl">
          Every program below is verified against official THECB, Federal
          Student Aid, university financial aid, or established Texas foundation
          sources. Zero fabricated awards.
        </p>
      </div>

      {/* Filters */}
      <div className="glass-panel rounded-2xl p-4 space-y-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#22D3EE]" />
            <Input
              type="search"
              placeholder="Search TEXAS Grant, Terry Foundation, Rice, UT Austin, Pell..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="md:col-span-3">
            <Select value={scope} onChange={(e) => setScope(e.target.value)}>
              <option value="all">All Providers & Campuses</option>
              <option value="statewide">Statewide / Federal / Foundations</option>
              <option value="institutional">Specific Texas Universities</option>
            </Select>
          </div>
          <div className="md:col-span-3">
            <Select
              value={deadlineMonth}
              onChange={(e) => setDeadlineMonth(e.target.value)}
            >
              {MONTHS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </Select>
          </div>
          <div className="md:col-span-1 flex items-center">
            <Button
              type="button"
              variant="ghost"
              size="md"
              onClick={reset}
              className="w-full"
              aria-label="Reset scholarship filters"
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={needOnly}
              onChange={(e) => setNeedOnly(e.target.checked)}
              className="h-4 w-4 rounded accent-[#22D3EE]"
            />
            Financial Need-Based
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={meritOnly}
              onChange={(e) => setMeritOnly(e.target.checked)}
              className="h-4 w-4 rounded accent-[#22D3EE]"
            />
            Merit-Based
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={texasOnly}
              onChange={(e) => setTexasOnly(e.target.checked)}
              className="h-4 w-4 rounded accent-[#22D3EE]"
            />
            Texas Residency Programs
          </label>
          <span className="ml-auto text-[#94A3B8]">
            Showing <strong className="text-[#F8FAFC]">{filtered.length}</strong>{" "}
            of {scholarships.length} verified programs
          </span>
        </div>
      </div>

      {/* Cards */}
      {filtered.length === 0 ? (
        <div className="glass-card p-10 text-center space-y-3">
          <p className="font-display text-lg font-semibold text-[#F8FAFC]">
            No verified scholarships match your current filters
          </p>
          <Button type="button" variant="primary" onClick={reset}>
            Reset Filters
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {filtered.map((s) => (
            <article
              key={s.id}
              className="glass-card p-6 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {s.financialNeedBased && (
                    <Badge variant="emerald">Need-Based</Badge>
                  )}
                  {s.meritBased && <Badge variant="violet">Merit-Based</Badge>}
                  <Badge variant="slate">{s.residencyRequired}</Badge>
                </div>

                <div>
                  <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
                    {s.name}
                  </h2>
                  <p className="text-xs text-[#94A3B8] mt-0.5">
                    Provider: <strong className="text-slate-300">{s.provider}</strong>
                  </p>
                  {s.universityName && (
                    <p className="text-xs text-[#60A5FA] mt-0.5">
                      {s.universitySlug ? (
                        <Link
                          href={`/universities/${s.universitySlug}`}
                          className="hover:underline"
                        >
                          Campus: {s.universityName}
                        </Link>
                      ) : (
                        <span>Applies to: {s.universityName}</span>
                      )}
                    </p>
                  )}
                </div>

                <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/8 p-3">
                  <p className="text-[11px] uppercase tracking-wider text-emerald-300 font-semibold">
                    Award Coverage
                  </p>
                  <p className="text-sm font-semibold text-[#F8FAFC] mt-0.5">
                    {s.amountDisplay}
                  </p>
                </div>

                <p className="text-xs leading-relaxed text-slate-300">
                  {s.eligibilitySummary}
                </p>

                <p className="flex items-center gap-1.5 text-xs text-[#94A3B8]">
                  <Calendar className="h-3.5 w-3.5 text-[#22D3EE] shrink-0" />
                  <span>
                    <strong className="text-slate-200">Deadline:</strong>{" "}
                    {s.deadline}
                  </span>
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-slate-800 pt-4">
                <span className="inline-flex items-center gap-1 text-[11px] text-[#94A3B8]">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  Verified{" "}
                  {new Date(s.verifiedAt).toLocaleDateString("en-US", {
                    month: "short",
                    year: "numeric",
                  })}{" "}
                  · {s.reportingYear}
                </span>
                <Button asChild variant="outline" size="sm">
                  <a
                    href={s.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Official Source
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
