import { NextRequest, NextResponse } from "next/server";
import {
  filterUniversities,
  getAllUniversities,
  getAvailableFacets,
  getDatasetMetadata,
  searchAutocomplete,
} from "@/lib/data/universities";
import type {
  CampusSetting,
  DegreeLevel,
  InstitutionType,
  OwnershipType,
  UniversityFilterParams,
} from "@/lib/types";

function parseList(value: string | null): string[] | undefined {
  if (!value) return undefined;
  const items = value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return items.length > 0 ? items : undefined;
}

function parseNumber(value: string | null): number | null {
  if (!value) return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  if (searchParams.get("mode") === "autocomplete") {
    const q = searchParams.get("q") || "";
    const results = searchAutocomplete(q, 8).map((u) => ({
      slug: u.slug,
      name: u.name,
      city: u.city,
      region: u.region,
      institutionType: u.institutionType,
      tuitionInState: u.costs.tuitionInState,
      acceptanceRate: u.metrics.acceptanceRate,
    }));
    return NextResponse.json({ results });
  }

  if (searchParams.get("mode") === "facets") {
    return NextResponse.json({
      facets: getAvailableFacets(),
      metadata: getDatasetMetadata(),
    });
  }

  const params: UniversityFilterParams = {
    q: searchParams.get("q") || undefined,
    institutionTypes: parseList(searchParams.get("institutionTypes")) as
      | InstitutionType[]
      | undefined,
    ownership: parseList(searchParams.get("ownership")) as
      | OwnershipType[]
      | undefined,
    regions: parseList(searchParams.get("regions")),
    cities: parseList(searchParams.get("cities")),
    campusSettings: parseList(searchParams.get("campusSettings")) as
      | CampusSetting[]
      | undefined,
    campusSizes: parseList(searchParams.get("campusSizes")),
    majors: parseList(searchParams.get("majors")),
    degreeLevels: parseList(searchParams.get("degreeLevels")) as
      | DegreeLevel[]
      | undefined,
    residency:
      searchParams.get("residency") === "out_of_state"
        ? "out_of_state"
        : "in_state",
    maxTuition: parseNumber(searchParams.get("maxTuition")),
    maxNetPrice: parseNumber(searchParams.get("maxNetPrice")),
    minAcceptanceRate: parseNumber(searchParams.get("minAcceptanceRate")),
    maxAcceptanceRate: parseNumber(searchParams.get("maxAcceptanceRate")),
    minGraduationRate: parseNumber(searchParams.get("minGraduationRate")),
    maxStudentFacultyRatio: parseNumber(
      searchParams.get("maxStudentFacultyRatio")
    ),
    housingOnly: searchParams.get("housingOnly") === "true",
    openAdmissionsOnly: searchParams.get("openAdmissionsOnly") === "true",
    zip: searchParams.get("zip") || undefined,
    maxDistanceMiles: parseNumber(searchParams.get("maxDistanceMiles")),
    sortBy:
      (searchParams.get("sortBy") as UniversityFilterParams["sortBy"]) ||
      "featured",
    page: parseNumber(searchParams.get("page")) ?? 1,
    pageSize: parseNumber(searchParams.get("pageSize")) ?? 24,
  };

  const result = filterUniversities(getAllUniversities(), params);
  return NextResponse.json({
    ...result,
    metadata: getDatasetMetadata(),
  });
}
