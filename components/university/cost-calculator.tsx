"use client";

import React, { useMemo, useState } from "react";
import { Calculator, ExternalLink, Info } from "lucide-react";
import type { UniversityRecord } from "@/lib/types";
import {
  calculateCostScenario,
  type CostCalculatorInput,
} from "@/lib/matching/cost-calculator";
import { formatCurrency } from "@/lib/utils";
import { Input, Select } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function CostOfAttendanceCalculator({
  university,
}: {
  university: UniversityRecord;
}) {
  const [residency, setResidency] =
    useState<CostCalculatorInput["residency"]>("in_state");
  const [housing, setHousing] =
    useState<CostCalculatorInput["housing"]>("on_campus");
  const [incomeBracket, setIncomeBracket] =
    useState<CostCalculatorInput["incomeBracket"]>("48_75k");
  const [annualScholarships, setAnnualScholarships] = useState(0);
  const [workStudyAnnual, setWorkStudyAnnual] = useState(0);
  const [yearsOfStudy, setYearsOfStudy] = useState(
    university.institutionType === "COMMUNITY_COLLEGE" ? 2 : 4
  );

  const scenario = useMemo(
    () =>
      calculateCostScenario(university, {
        residency,
        housing,
        incomeBracket,
        annualScholarships,
        annualGrantsOverride: null,
        workStudyAnnual,
        yearsOfStudy,
      }),
    [
      university,
      residency,
      housing,
      incomeBracket,
      annualScholarships,
      workStudyAnnual,
      yearsOfStudy,
    ]
  );

  return (
    <div className="glass-card p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Calculator className="h-5 w-5 text-[#22D3EE]" />
            <h2 className="font-display text-xl font-bold text-[#F8FAFC]">
              Cost of Attendance & Financial Aid Scenario Calculator
            </h2>
          </div>
          <p className="text-xs text-[#94A3B8]">
            Distinguishes official sticker tuition, Total Cost of Attendance,
            IPEDS income-bracket Average Net Price, and your personalized aid
            estimate.
          </p>
        </div>
        {university.netPriceCalcUrl && (
          <a
            href={university.netPriceCalcUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#22D3EE]/35 bg-[#22D3EE]/10 px-3 py-1.5 text-xs font-medium text-[#22D3EE] hover:bg-[#22D3EE]/20 transition-colors"
          >
            Official Net Price Calculator
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Controls */}
        <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
              Residency Status
            </label>
            <Select
              value={residency}
              onChange={(e) =>
                setResidency(e.target.value as CostCalculatorInput["residency"])
              }
            >
              <option value="in_state">Texas Resident (In-State)</option>
              <option value="out_of_state">Out-of-State</option>
            </Select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
              Housing Plan
            </label>
            <Select
              value={housing}
              onChange={(e) =>
                setHousing(e.target.value as CostCalculatorInput["housing"])
              }
            >
              <option value="on_campus">On-Campus Dorm & Meals</option>
              <option value="off_campus">Off-Campus Apartment</option>
              <option value="with_family">Living with Family ($0 housing)</option>
            </Select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
              Family Income Bracket (IPEDS Aid Baseline)
            </label>
            <Select
              value={incomeBracket}
              onChange={(e) =>
                setIncomeBracket(
                  e.target.value as CostCalculatorInput["incomeBracket"]
                )
              }
            >
              <option value="0_30k">$0 – $30,000</option>
              <option value="30_48k">$30,001 – $48,000</option>
              <option value="48_75k">$48,001 – $75,000</option>
              <option value="75_110k">$75,001 – $110,000</option>
              <option value="110k_plus">$110,001+</option>
            </Select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
              Planned Years of Study
            </label>
            <Select
              value={yearsOfStudy}
              onChange={(e) => setYearsOfStudy(Number(e.target.value))}
            >
              <option value={2}>2 Years (Associate / Transfer)</option>
              <option value={4}>4 Years (Bachelor&apos;s)</option>
              <option value={5}>5 Years (Engineering / Dual)</option>
            </Select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
              Additional Scholarships ($ / yr)
            </label>
            <Input
              type="number"
              min={0}
              step={500}
              value={annualScholarships}
              onChange={(e) =>
                setAnnualScholarships(Math.max(0, Number(e.target.value) || 0))
              }
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
              Work-Study / Part-Time Contribution ($ / yr)
            </label>
            <Input
              type="number"
              min={0}
              step={500}
              value={workStudyAnnual}
              onChange={(e) =>
                setWorkStudyAnnual(Math.max(0, Number(e.target.value) || 0))
              }
            />
          </div>
        </div>

        {/* Breakdown Results */}
        <div className="lg:col-span-6 rounded-2xl border border-slate-700/60 bg-[#0B1221] p-5 space-y-3">
          <div className="flex items-center justify-between text-xs text-[#94A3B8]">
            <span>Official Sticker Tuition & Fees</span>
            <span className="font-semibold text-[#F8FAFC]">
              {formatCurrency(scenario.stickerTuitionAndFees)}
            </span>
          </div>
          <div className="flex items-center justify-between text-xs text-[#94A3B8]">
            <span>Housing & Meals ({housing.replace("_", " ")})</span>
            <span className="font-semibold text-[#F8FAFC]">
              {formatCurrency(scenario.housingAndMeals)}
            </span>
          </div>
          <div className="flex items-center justify-between text-xs text-[#94A3B8]">
            <span>Books, Supplies & Other Reported Expenses</span>
            <span className="font-semibold text-[#F8FAFC]">
              {scenario.booksAndSupplies !== null || scenario.otherExpenses !== null
                ? formatCurrency(
                    (scenario.booksAndSupplies ?? 0) +
                      (scenario.otherExpenses ?? 0)
                  )
                : "Not available"}
            </span>
          </div>
          <div className="border-t border-slate-800 pt-2.5 flex items-center justify-between text-sm">
            <span className="font-medium text-slate-300">
              Sticker Total Annual COA
            </span>
            <span className="font-bold text-[#F8FAFC]">
              {formatCurrency(scenario.stickerTotalAnnualCOA)}
            </span>
          </div>
          <div className="flex items-center justify-between text-xs text-emerald-300">
            <span>Est. Grants, Scholarships & Work-Study</span>
            <span className="font-semibold">
              − {formatCurrency(scenario.estimatedAidAndGrants)}
            </span>
          </div>

          <div className="mt-3 rounded-xl border border-[#22D3EE]/35 bg-[#172033]/80 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <Badge variant="cyan" className="mb-1">
                Personalized Estimate
              </Badge>
              <p className="text-xs text-[#94A3B8]">
                Est. Annual Out-of-Pocket ({yearsOfStudy}-yr total:{" "}
                <strong className="text-[#F8FAFC]">
                  {formatCurrency(scenario.estimatedMultiYearTotal)}
                </strong>
                )
              </p>
            </div>
            <p className="font-display text-2xl font-extrabold text-[#22D3EE]">
              {formatCurrency(scenario.estimatedAnnualOutOfPocket)}
              <span className="text-xs font-normal text-[#94A3B8]">/yr</span>
            </p>
          </div>

          {scenario.missingComponents.length > 0 && (
            <p className="text-[11px] text-amber-300">
              Missing IPEDS components excluded from sum:{" "}
              {scenario.missingComponents.join(", ")}.
            </p>
          )}
          <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-[#94A3B8]">
            <Info className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[#60A5FA]" />
            {scenario.disclaimer}
          </p>
        </div>
      </div>
    </div>
  );
}
