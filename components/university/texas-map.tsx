"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { MapPin, ArrowUpRight, Sparkles } from "lucide-react";
import type { UniversityRecord } from "@/lib/types";
import {
  formatCurrency,
  formatInstitutionTypeShort,
  formatPercent,
} from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

/**
 * Interactive Geographic Texas University Map
 * Projects real IPEDS latitude/longitude coordinates onto a crisp stylized Texas SVG canvas.
 * Texas bounds: Lat 25.8° to 36.5° N, Lon -106.65° to -93.5° W.
 */
const MIN_LON = -106.8;
const MAX_LON = -93.3;
const MIN_LAT = 25.6;
const MAX_LAT = 36.7;

const SVG_W = 680;
const SVG_H = 560;

function project(lat: number, lon: number): { x: number; y: number } {
  const x = ((lon - MIN_LON) / (MAX_LON - MIN_LON)) * (SVG_W - 60) + 30;
  const y = ((MAX_LAT - lat) / (MAX_LAT - MIN_LAT)) * (SVG_H - 60) + 30;
  return { x, y };
}

// Stylized Texas state silhouette path built from key Texas border coordinates
const TEXAS_BORDER_COORDS: Array<[number, number]> = [
  [36.5, -103.0],
  [36.5, -100.0],
  [34.56, -100.0],
  [34.4, -99.2],
  [33.85, -98.0],
  [33.9, -96.5],
  [33.65, -94.05],
  [32.0, -94.05],
  [31.0, -93.55],
  [29.7, -93.85],
  [29.3, -94.8],
  [28.6, -96.2],
  [27.8, -97.2],
  [26.0, -97.15],
  [25.95, -97.6],
  [26.4, -99.1],
  [27.5, -99.5],
  [29.35, -100.9],
  [29.8, -102.3],
  [29.0, -103.2],
  [29.6, -104.4],
  [31.78, -106.5],
  [32.0, -106.5],
  [32.0, -103.05],
  [36.5, -103.0],
];

const TEXAS_PATH = TEXAS_BORDER_COORDS.map(([lat, lon], idx) => {
  const { x, y } = project(lat, lon);
  return `${idx === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
}).join(" ") + " Z";

const MAJOR_CITY_LABELS: Array<{ name: string; lat: number; lon: number }> = [
  { name: "Austin", lat: 30.267, lon: -97.743 },
  { name: "Dallas–Fort Worth", lat: 32.82, lon: -97.02 },
  { name: "Houston", lat: 29.76, lon: -95.369 },
  { name: "San Antonio", lat: 29.424, lon: -98.493 },
  { name: "El Paso", lat: 31.761, lon: -106.485 },
  { name: "Lubbock", lat: 33.577, lon: -101.855 },
  { name: "Amarillo", lat: 35.222, lon: -101.831 },
  { name: "RGV / Edinburg", lat: 26.301, lon: -98.163 },
];

const PIN_COLORS: Record<string, string> = {
  PUBLIC_UNIVERSITY: "#22D3EE",
  PRIVATE_NONPROFIT_UNIVERSITY: "#8B5CF6",
  COMMUNITY_COLLEGE: "#34D399",
  TECHNICAL_COLLEGE: "#FBBF24",
  PRIVATE_FOR_PROFIT: "#94A3B8",
};

export function TexasUniversityMap({
  universities,
}: {
  universities: UniversityRecord[];
}) {
  const mappable = useMemo(
    () =>
      universities.filter(
        (u) =>
          u.latitude !== null &&
          u.longitude !== null &&
          u.latitude >= 25 &&
          u.latitude <= 37 &&
          u.longitude <= -93 &&
          u.longitude >= -107
      ),
    [universities]
  );

  const [selected, setSelected] = useState<UniversityRecord | null>(
    mappable[0] ?? null
  );

  const active =
    selected && mappable.some((u) => u.slug === selected.slug)
      ? selected
      : mappable[0] ?? null;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="lg:col-span-8 rounded-[20px] border border-slate-700/50 bg-[#0C1426] p-4 sm:p-6 relative overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h3 className="font-display text-base font-semibold text-[#F8FAFC]">
              Interactive Texas Campus Map
            </h3>
            <p className="text-xs text-[#94A3B8]">
              Plotting {mappable.length} matching campuses using verified IPEDS
              coordinates. Click any pin to inspect.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#94A3B8]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#22D3EE]" />
              Public 4-Yr
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#8B5CF6]" />
              Private 4-Yr
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              Community
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
              Technical
            </span>
          </div>
        </div>

        <div className="w-full overflow-hidden rounded-2xl bg-[#080D18]/90 border border-slate-800/80">
          <svg
            viewBox={`0 0 ${SVG_W} ${SVG_H}`}
            className="w-full h-auto max-h-[520px]"
            role="img"
            aria-label="Interactive geographic map of Texas colleges and universities"
          >
            <defs>
              <linearGradient id="txFill" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#172033" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#111827" stopOpacity="0.95" />
              </linearGradient>
              <filter id="pinGlow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Texas Outline */}
            <path
              d={TEXAS_PATH}
              fill="url(#txFill)"
              stroke="#334155"
              strokeWidth="2"
              strokeLinejoin="round"
            />

            {/* Major City Labels */}
            {MAJOR_CITY_LABELS.map((c) => {
              const { x, y } = project(c.lat, c.lon);
              return (
                <g key={c.name} className="pointer-events-none">
                  <text
                    x={x + 8}
                    y={y - 8}
                    fill="#64748B"
                    fontSize="11"
                    fontWeight="500"
                  >
                    {c.name}
                  </text>
                </g>
              );
            })}

            {/* Institution Pins */}
            {mappable.map((u) => {
              const { x, y } = project(u.latitude!, u.longitude!);
              const isSelected = active?.slug === u.slug;
              const color = PIN_COLORS[u.institutionType] || "#22D3EE";
              return (
                <g
                  key={u.slug}
                  transform={`translate(${x}, ${y})`}
                  className="cursor-pointer"
                  onClick={() => setSelected(u)}
                  role="button"
                  tabIndex={0}
                  aria-label={`${u.name} in ${u.city}, Texas`}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelected(u);
                    }
                  }}
                >
                  {isSelected && (
                    <circle
                      r={13}
                      fill={color}
                      fillOpacity={0.22}
                      stroke={color}
                      strokeWidth={1.5}
                    />
                  )}
                  <circle
                    r={isSelected ? 6.5 : u.isFeatured ? 5 : 3.6}
                    fill={color}
                    stroke="#080D18"
                    strokeWidth={1.4}
                    filter={isSelected ? "url(#pinGlow)" : undefined}
                  />
                  <title>
                    {u.name} ({u.city}, TX) — Tuition:{" "}
                    {formatCurrency(u.costs.tuitionInState)}
                  </title>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Selected Campus Inspector Panel */}
      <div className="lg:col-span-4 flex flex-col justify-between rounded-[20px] border border-slate-700/50 bg-[#172033]/90 p-5">
        {active ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="cyan">
                {formatInstitutionTypeShort(active.institutionType)}
              </Badge>
              <Badge variant="slate">{active.region}</Badge>
            </div>
            <div>
              <h4 className="font-display text-lg font-bold text-[#F8FAFC]">
                {active.name}
              </h4>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-[#94A3B8]">
                <MapPin className="h-4 w-4 text-[#22D3EE]" />
                {active.city}, TX {active.zip ?? ""}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[#0B1221] border border-slate-800 p-3">
                <p className="text-[11px] text-[#94A3B8]">In-State Tuition</p>
                <p className="text-sm font-semibold text-[#F8FAFC] mt-0.5">
                  {formatCurrency(active.costs.tuitionInState)}
                </p>
              </div>
              <div className="rounded-xl bg-[#0B1221] border border-slate-800 p-3">
                <p className="text-[11px] text-[#94A3B8]">Avg. Net Price</p>
                <p className="text-sm font-semibold text-[#22D3EE] mt-0.5">
                  {formatCurrency(active.costs.avgNetPriceOverall)}
                </p>
              </div>
              <div className="rounded-xl bg-[#0B1221] border border-slate-800 p-3">
                <p className="text-[11px] text-[#94A3B8]">Acceptance Rate</p>
                <p className="text-sm font-semibold text-[#F8FAFC] mt-0.5">
                  {active.openAdmissions
                    ? "Open"
                    : formatPercent(active.metrics.acceptanceRate, 0)}
                </p>
              </div>
              <div className="rounded-xl bg-[#0B1221] border border-slate-800 p-3">
                <p className="text-[11px] text-[#94A3B8]">6-Yr Graduation</p>
                <p className="text-sm font-semibold text-[#F8FAFC] mt-0.5">
                  {formatPercent(active.metrics.graduationRate6Yr, 0)}
                </p>
              </div>
            </div>

            {active.programs.length > 0 && (
              <div>
                <p className="text-xs font-medium text-[#94A3B8] mb-2">
                  Top IPEDS Degree Programs
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {active.programs.slice(0, 4).map((p) => (
                    <Badge key={p.cipCode} variant="slate">
                      {p.category}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <p className="text-xs leading-relaxed text-[#94A3B8]">
              {active.overview}
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Sparkles className="h-8 w-8 text-[#94A3B8] mb-2" />
            <p className="text-sm text-[#94A3B8]">
              No mappable institutions match your active filters.
            </p>
          </div>
        )}

        {active && (
          <div className="mt-6 flex flex-col gap-2 border-t border-slate-800 pt-4">
            <Button asChild variant="primary" size="md" className="w-full">
              <Link href={`/universities/${active.slug}`}>
                View Full University Profile
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
            <p className="text-[11px] text-center text-[#94A3B8]">
              IPEDS UNITID {active.unitId} · {active.reportingYear}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
