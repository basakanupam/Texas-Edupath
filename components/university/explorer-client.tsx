"use client";

import React, { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Search,
  SlidersHorizontal,
  Map as MapIcon,
  LayoutGrid,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import type {
  CampusSetting,
  InstitutionType,
  UniversityFilterParams,
  UniversityRecord,
} from "@/lib/types";
import { filterUniversities } from "@/lib/data/filter-universities";
import { TEXAS_REGIONS } from "@/lib/data/texas-geo";
import { UniversityCard } from "@/components/university/university-card";
import { TexasUniversityMap } from "@/components/university/texas-map";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input, Select } from "@/components/ui/card";

interface ExplorerClientProps {
  initialUniversities: UniversityRecord[];
  availableMajors: Array<{ name: string; count: number }>;
  reportingYear: string;
}

const INSTITUTION_TYPE_OPTIONS: Array<{
  value: InstitutionType;
  label: string;
}> = [
  { value: "PUBLIC_UNIVERSITY", label: "Public 4-Year Universities" },
  { value: "PRIVATE_NONPROFIT_UNIVERSITY", label: "Private Nonprofit Universities" },
  { value: "COMMUNITY_COLLEGE", label: "Public Community Colleges" },
  { value: "TECHNICAL_COLLEGE", label: "Technical & Career Colleges" },
  { value: "PRIVATE_FOR_PROFIT", label: "Private Career / For-Profit" },
];

const CAMPUS_SIZE_OPTIONS = ["Small", "Medium", "Large", "Very Large"];

const SETTING_OPTIONS: Array<{ value: CampusSetting; label: string }> = [
  { value: "CITY_LARGE", label: "Large City" },
  { value: "CITY_MIDSIZE", label: "Midsize City" },
  { value: "CITY_SMALL", label: "Small City" },
  { value: "SUBURB", label: "Suburban" },
  { value: "TOWN", label: "College Town" },
  { value: "RURAL", label: "Rural" },
];

export function ExplorerClient({
  initialUniversities,
  availableMajors,
  reportingYear,
}: ExplorerClientProps) {
  const searchParams = useSearchParams();

  const [viewMode, setViewMode] = useState<"grid" | "map">("grid");
  const [filtersOpen, setFiltersOpen] = useState(true);

  const [q, setQ] = useState(searchParams.get("q") || "");
  const [residency, setResidency] = useState<"in_state" | "out_of_state">(
    "in_state"
  );
  const [institutionTypes, setInstitutionTypes] = useState<InstitutionType[]>(
    []
  );
  const [regions, setRegions] = useState<string[]>([]);
  const [majors, setMajors] = useState<string[]>(() => {
    const param = searchParams.get("majors");
    return param ? param.split(",").filter(Boolean) : [];
  });
  const [campusSizes, setCampusSizes] = useState<string[]>([]);
  const [campusSettings, setCampusSettings] = useState<CampusSetting[]>([]);
  const [maxTuition, setMaxTuition] = useState<string>(
    searchParams.get("maxTuition") || ""
  );
  const [maxNetPrice, setMaxNetPrice] = useState<string>(
    searchParams.get("maxNetPrice") || ""
  );
  const [maxAcceptanceRate, setMaxAcceptanceRate] = useState<string>("");
  const [minGraduationRate, setMinGraduationRate] = useState<string>("");
  const [maxStudentFacultyRatio, setMaxStudentFacultyRatio] = useState<string>("");
  const [housingOnly, setHousingOnly] = useState(false);
  const [openAdmissionsOnly, setOpenAdmissionsOnly] = useState(false);
  const [zip, setZip] = useState("");
  const [maxDistanceMiles, setMaxDistanceMiles] = useState<string>("");
  const [sortBy, setSortBy] =
    useState<UniversityFilterParams["sortBy"]>("featured");
  const [page, setPage] = useState(1);

  const toggleItem = <T extends string>(
    list: T[],
    setter: React.Dispatch<React.SetStateAction<T[]>>,
    val: T
  ) => {
    setPage(1);
    setter(list.includes(val) ? list.filter((i) => i !== val) : [...list, val]);
  };

  const resetAll = () => {
    setQ("");
    setResidency("in_state");
    setInstitutionTypes([]);
    setRegions([]);
    setMajors([]);
    setCampusSizes([]);
    setCampusSettings([]);
    setMaxTuition("");
    setMaxNetPrice("");
    setMaxAcceptanceRate("");
    setMinGraduationRate("");
    setMaxStudentFacultyRatio("");
    setHousingOnly(false);
    setOpenAdmissionsOnly(false);
    setZip("");
    setMaxDistanceMiles("");
    setSortBy("featured");
    setPage(1);
  };

  const filterParams: UniversityFilterParams = useMemo(
    () => ({
      q: q || undefined,
      residency,
      institutionTypes: institutionTypes.length ? institutionTypes : undefined,
      regions: regions.length ? regions : undefined,
      majors: majors.length ? majors : undefined,
      campusSizes: campusSizes.length ? campusSizes : undefined,
      campusSettings: campusSettings.length ? campusSettings : undefined,
      maxTuition: maxTuition ? Number(maxTuition) : null,
      maxNetPrice: maxNetPrice ? Number(maxNetPrice) : null,
      maxAcceptanceRate: maxAcceptanceRate
        ? Number(maxAcceptanceRate) / 100
        : null,
      minGraduationRate: minGraduationRate
        ? Number(minGraduationRate) / 100
        : null,
      maxStudentFacultyRatio: maxStudentFacultyRatio
        ? Number(maxStudentFacultyRatio)
        : null,
      housingOnly,
      openAdmissionsOnly,
      zip: zip.trim().length >= 3 ? zip.trim() : undefined,
      maxDistanceMiles: maxDistanceMiles ? Number(maxDistanceMiles) : null,
      sortBy,
      page,
      pageSize: viewMode === "map" ? 250 : 18,
    }),
    [
      q,
      residency,
      institutionTypes,
      regions,
      majors,
      campusSizes,
      campusSettings,
      maxTuition,
      maxNetPrice,
      maxAcceptanceRate,
      minGraduationRate,
      maxStudentFacultyRatio,
      housingOnly,
      openAdmissionsOnly,
      zip,
      maxDistanceMiles,
      sortBy,
      page,
      viewMode,
    ]
  );

  const result = useMemo(
    () => filterUniversities(initialUniversities, filterParams),
    [initialUniversities, filterParams]
  );

  const activeFilterCount =
    institutionTypes.length +
    regions.length +
    majors.length +
    campusSizes.length +
    campusSettings.length +
    (maxTuition ? 1 : 0) +
    (maxNetPrice ? 1 : 0) +
    (maxAcceptanceRate ? 1 : 0) +
    (minGraduationRate ? 1 : 0) +
    (maxStudentFacultyRatio ? 1 : 0) +
    (housingOnly ? 1 : 0) +
    (openAdmissionsOnly ? 1 : 0) +
    (zip && maxDistanceMiles ? 1 : 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between mb-8">
        <div>
          <Badge variant="cyan" className="mb-2">
            {reportingYear}
          </Badge>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F8FAFC]">
            Texas University Explorer
          </h1>
          <p className="mt-1.5 text-sm text-[#94A3B8]">
            Browse {initialUniversities.length} verified Texas public
            universities, private colleges, community colleges, and technical
            institutes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-700/80 bg-[#111827] p-1">
            <button
              type="button"
              onClick={() => setResidency("in_state")}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                residency === "in_state"
                  ? "bg-[#22D3EE]/20 text-[#22D3EE]"
                  : "text-[#94A3B8] hover:text-[#F8FAFC]"
              }`}
            >
              Texas Resident
            </button>
            <button
              type="button"
              onClick={() => setResidency("out_of_state")}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                residency === "out_of_state"
                  ? "bg-[#22D3EE]/20 text-[#22D3EE]"
                  : "text-[#94A3B8] hover:text-[#F8FAFC]"
              }`}
            >
              Out-of-State
            </button>
          </div>

          <div className="inline-flex rounded-xl border border-slate-700/80 bg-[#111827] p-1">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="List and grid view"
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                viewMode === "grid"
                  ? "bg-[#172033] text-[#F8FAFC]"
                  : "text-[#94A3B8] hover:text-[#F8FAFC]"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              List
            </button>
            <button
              type="button"
              onClick={() => setViewMode("map")}
              aria-label="Interactive Texas map view"
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                viewMode === "map"
                  ? "bg-[#172033] text-[#F8FAFC]"
                  : "text-[#94A3B8] hover:text-[#F8FAFC]"
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" />
              Map
            </button>
          </div>
        </div>
      </div>

      {/* Top Search & Sort Bar */}
      <div className="glass-panel rounded-2xl p-3.5 mb-6 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#22D3EE]" />
          <Input
            type="search"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder="Filter by university name, city, region, or major..."
            className="pl-10"
            aria-label="Filter universities"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="secondary"
            size="md"
            onClick={() => setFiltersOpen((v) => !v)}
          >
            <SlidersHorizontal className="h-4 w-4 text-[#22D3EE]" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="rounded-full bg-[#22D3EE]/20 px-2 py-0.5 text-xs text-[#22D3EE]">
                {activeFilterCount}
              </span>
            )}
          </Button>

          <Select
            aria-label="Sort universities"
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value as UniversityFilterParams["sortBy"]);
              setPage(1);
            }}
            className="w-auto min-w-[200px]"
          >
            <option value="featured">Sort: Featured & Enrollment</option>
            <option value="tuition_asc">Tuition: Low to High</option>
            <option value="tuition_desc">Tuition: High to Low</option>
            <option value="net_price_asc">Avg. Net Price: Low to High</option>
            <option value="graduation_desc">Graduation Rate: High to Low</option>
            <option value="earnings_desc">10-Yr Median Earnings: High to Low</option>
            <option value="acceptance_asc">Most Selective First</option>
            <option value="acceptance_desc">Highest Acceptance First</option>
            <option value="name_asc">Name: A to Z</option>
          </Select>

          {(activeFilterCount > 0 || q) && (
            <Button
              type="button"
              variant="ghost"
              size="md"
              onClick={resetAll}
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </Button>
          )}
        </div>
      </div>

      {/* Main Content Layout: Sidebar Filters + Results */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {filtersOpen && (
          <aside
            aria-label="Advanced institution filters"
            className="lg:col-span-3 space-y-5 rounded-[20px] border border-slate-700/50 bg-[#111827]/90 p-5 h-fit"
          >
            {/* Institution Classification */}
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#22D3EE] mb-2.5">
                Institution Type
              </h2>
              <div className="space-y-2">
                {INSTITUTION_TYPE_OPTIONS.map((opt) => (
                  <label
                    key={opt.value}
                    className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer hover:text-[#F8FAFC]"
                  >
                    <input
                      type="checkbox"
                      checked={institutionTypes.includes(opt.value)}
                      onChange={() =>
                        toggleItem(
                          institutionTypes,
                          setInstitutionTypes,
                          opt.value
                        )
                      }
                      className="h-4 w-4 rounded border-slate-600 bg-[#080D18] accent-[#22D3EE]"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Academics: Majors & Outcomes */}
            <div className="border-t border-slate-800 pt-4 space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">
                Academics & Majors
              </h2>
              <div className="max-h-40 overflow-y-auto space-y-1.5 pr-1">
                {availableMajors.slice(0, 18).map((m) => (
                  <label
                    key={m.name}
                    className="flex items-center justify-between gap-2 text-xs text-slate-300 cursor-pointer hover:text-[#F8FAFC]"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <input
                        type="checkbox"
                        checked={majors.includes(m.name)}
                        onChange={() => toggleItem(majors, setMajors, m.name)}
                        className="h-3.5 w-3.5 rounded accent-[#22D3EE]"
                      />
                      <span className="truncate">{m.name}</span>
                    </span>
                    <span className="text-[10px] text-[#94A3B8]">{m.count}</span>
                  </label>
                ))}
              </div>
              <div>
                <label className="block text-[11px] text-[#94A3B8] mb-1">
                  Min 6-Yr Graduation Rate (%)
                </label>
                <Input
                  type="number"
                  min={0}
                  max={100}
                  placeholder="e.g. 50"
                  value={minGraduationRate}
                  onChange={(e) => {
                    setMinGraduationRate(e.target.value);
                    setPage(1);
                  }}
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#94A3B8] mb-1">
                  Max Student-to-Faculty Ratio
                </label>
                <Input
                  type="number"
                  min={5}
                  max={50}
                  placeholder="e.g. 18"
                  value={maxStudentFacultyRatio}
                  onChange={(e) => {
                    setMaxStudentFacultyRatio(e.target.value);
                    setPage(1);
                  }}
                />
              </div>
            </div>

            {/* Finance */}
            <div className="border-t border-slate-800 pt-4 space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">
                Finance & Affordability
              </h2>
              <div>
                <label className="block text-[11px] text-[#94A3B8] mb-1">
                  Max Annual Tuition ($)
                </label>
                <Input
                  type="number"
                  min={0}
                  step={1000}
                  placeholder="e.g. 15000"
                  value={maxTuition}
                  onChange={(e) => {
                    setMaxTuition(e.target.value);
                    setPage(1);
                  }}
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#94A3B8] mb-1">
                  Max IPEDS Avg. Net Price ($)
                </label>
                <Input
                  type="number"
                  min={0}
                  step={1000}
                  placeholder="e.g. 20000"
                  value={maxNetPrice}
                  onChange={(e) => {
                    setMaxNetPrice(e.target.value);
                    setPage(1);
                  }}
                />
              </div>
            </div>

            {/* Admissions */}
            <div className="border-t border-slate-800 pt-4 space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">
                Admissions
              </h2>
              <div>
                <label className="block text-[11px] text-[#94A3B8] mb-1">
                  Max Acceptance Rate (%)
                </label>
                <Input
                  type="number"
                  min={1}
                  max={100}
                  placeholder="e.g. 75"
                  value={maxAcceptanceRate}
                  onChange={(e) => {
                    setMaxAcceptanceRate(e.target.value);
                    setPage(1);
                  }}
                />
              </div>
              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={openAdmissionsOnly}
                  onChange={(e) => {
                    setOpenAdmissionsOnly(e.target.checked);
                    setPage(1);
                  }}
                  className="h-4 w-4 rounded accent-[#22D3EE]"
                />
                Open Admissions Only
              </label>
            </div>

            {/* Location & ZIP Distance */}
            <div className="border-t border-slate-800 pt-4 space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">
                Texas Region & Distance
              </h2>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] text-[#94A3B8] mb-1">
                    Your TX ZIP
                  </label>
                  <Input
                    type="text"
                    maxLength={5}
                    placeholder="78701"
                    value={zip}
                    onChange={(e) => {
                      setZip(e.target.value.replace(/[^0-9]/g, ""));
                      setPage(1);
                    }}
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#94A3B8] mb-1">
                    Max Miles
                  </label>
                  <Input
                    type="number"
                    min={10}
                    max={600}
                    placeholder="150"
                    value={maxDistanceMiles}
                    onChange={(e) => {
                      setMaxDistanceMiles(e.target.value);
                      setPage(1);
                    }}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                {TEXAS_REGIONS.map((reg) => (
                  <label
                    key={reg}
                    className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer hover:text-[#F8FAFC]"
                  >
                    <input
                      type="checkbox"
                      checked={regions.includes(reg)}
                      onChange={() => toggleItem(regions, setRegions, reg)}
                      className="h-3.5 w-3.5 rounded accent-[#22D3EE]"
                    />
                    <span>{reg}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Campus Experience */}
            <div className="border-t border-slate-800 pt-4 space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">
                Campus Experience
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {CAMPUS_SIZE_OPTIONS.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => toggleItem(campusSizes, setCampusSizes, sz)}
                    className={`rounded-lg border px-2.5 py-1 text-xs cursor-pointer transition-colors ${
                      campusSizes.includes(sz)
                        ? "border-[#22D3EE] bg-[#22D3EE]/15 text-[#22D3EE]"
                        : "border-slate-700 bg-[#0B1221] text-[#94A3B8]"
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {SETTING_OPTIONS.map((st) => (
                  <button
                    key={st.value}
                    type="button"
                    onClick={() =>
                      toggleItem(campusSettings, setCampusSettings, st.value)
                    }
                    className={`rounded-lg border px-2.5 py-1 text-xs cursor-pointer transition-colors ${
                      campusSettings.includes(st.value)
                        ? "border-[#8B5CF6] bg-[#8B5CF6]/15 text-[#C4B5FD]"
                        : "border-slate-700 bg-[#0B1221] text-[#94A3B8]"
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={housingOnly}
                  onChange={(e) => {
                    setHousingOnly(e.target.checked);
                    setPage(1);
                  }}
                  className="h-4 w-4 rounded accent-[#22D3EE]"
                />
                On-Campus Housing Reported
              </label>
            </div>
          </aside>
        )}

        {/* Results Pane */}
        <div className={filtersOpen ? "lg:col-span-9" : "lg:col-span-12"}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-[#94A3B8]">
              Showing{" "}
              <span className="font-semibold text-[#F8FAFC]">
                {result.items.length}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-[#F8FAFC]">
                {result.total}
              </span>{" "}
              matching Texas institutions
            </p>
            {majors.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {majors.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => toggleItem(majors, setMajors, m)}
                    className="inline-flex items-center gap-1 rounded-full bg-[#22D3EE]/15 border border-[#22D3EE]/35 px-2.5 py-0.5 text-xs text-[#22D3EE] cursor-pointer"
                  >
                    {m}
                    <X className="h-3 w-3" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {result.total === 0 ? (
            <div className="glass-card p-12 text-center space-y-4">
              <p className="font-display text-lg font-semibold text-[#F8FAFC]">
                No Texas institutions match all active filters
              </p>
              <p className="text-sm text-[#94A3B8] max-w-md mx-auto">
                Try relaxing your maximum net price, acceptance rate, or
                distance filter to see more campuses.
              </p>
              <Button type="button" variant="primary" onClick={resetAll}>
                Clear All Filters
              </Button>
            </div>
          ) : viewMode === "map" ? (
            <TexasUniversityMap universities={result.items} />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                {result.items.map((u) => (
                  <UniversityCard
                    key={u.slug}
                    university={u}
                    residency={residency}
                  />
                ))}
              </div>

              {/* Pagination */}
              {result.totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-3">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>
                  <span className="text-xs text-[#94A3B8]">
                    Page <strong className="text-[#F8FAFC]">{result.page}</strong>{" "}
                    of {result.totalPages}
                  </span>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={page >= result.totalPages}
                    onClick={() =>
                      setPage((p) => Math.min(result.totalPages, p + 1))
                    }
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
