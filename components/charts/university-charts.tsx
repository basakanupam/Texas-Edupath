"use client";

import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from "recharts";
import type { AcademicProgramRecord, UniversityCostsRecord } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

export function NetPriceIncomeChart({
  costs,
}: {
  costs: UniversityCostsRecord;
}) {
  const data = [
    { bracket: "$0–$30k", price: costs.avgNetPrice0To30k },
    { bracket: "$30k–$48k", price: costs.avgNetPrice30To48k },
    { bracket: "$48k–$75k", price: costs.avgNetPrice48To75k },
    { bracket: "$75k–$110k", price: costs.avgNetPrice75To110k },
    { bracket: "$110k+", price: costs.avgNetPrice110kPlus },
  ].filter((d): d is { bracket: string; price: number } => d.price !== null);

  if (data.length === 0) {
    return (
      <div className="rounded-xl border border-slate-800 bg-[#0B1221] p-6 text-center text-sm text-[#94A3B8]">
        Income-bracket Average Net Price data is not available for this
        institution in the current IPEDS release.
      </div>
    );
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: 4, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
          <XAxis
            dataKey="bracket"
            tick={{ fill: "#94A3B8", fontSize: 11 }}
            axisLine={{ stroke: "#334155" }}
          />
          <YAxis
            tick={{ fill: "#94A3B8", fontSize: 11 }}
            axisLine={{ stroke: "#334155" }}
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
            formatter={(val: number) => [formatCurrency(val), "IPEDS Avg. Net Price"]}
          />
          <Bar dataKey="price" radius={[8, 8, 0, 0]}>
            {data.map((_, idx) => (
              <Cell
                key={idx}
                fill={idx % 2 === 0 ? "#22D3EE" : "#60A5FA"}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ProgramShareChart({
  programs,
}: {
  programs: AcademicProgramRecord[];
}) {
  const data = programs
    .filter((p) => p.shareOfDegrees !== null && p.shareOfDegrees > 0)
    .slice(0, 8)
    .map((p) => ({
      name: p.category,
      percent: Number(((p.shareOfDegrees ?? 0) * 100).toFixed(1)),
    }));

  if (data.length === 0) {
    return (
      <div className="rounded-xl border border-slate-800 bg-[#0B1221] p-6 text-center text-sm text-[#94A3B8]">
        IPEDS conferred degree share breakdown is not available for this
        institution.
      </div>
    );
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 6, right: 20, left: 10, bottom: 6 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
          <XAxis
            type="number"
            tick={{ fill: "#94A3B8", fontSize: 11 }}
            tickFormatter={(v: number) => `${v}%`}
          />
          <YAxis
            type="category"
            dataKey="name"
            width={150}
            tick={{ fill: "#E2E8F0", fontSize: 11 }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#0B1221",
              border: "1px solid rgba(139,92,246,0.4)",
              borderRadius: "12px",
              color: "#F8FAFC",
              fontSize: "12px",
            }}
            formatter={(val: number) => [`${val}%`, "Share of Conferred Degrees"]}
          />
          <Bar dataKey="percent" fill="#8B5CF6" radius={[0, 8, 8, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
