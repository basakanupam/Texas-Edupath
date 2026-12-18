import type { UniversityFilterParams, UniversityRecord } from "../types";
import {
  haversineDistanceMiles,
  lookupTexasZipCoordinates,
} from "./texas-geo";

export interface FilteredUniversitiesResult {
  items: Array<UniversityRecord & { distanceMiles: number | null }>;
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export function filterUniversities(
  universities: UniversityRecord[],
  params: UniversityFilterParams
): FilteredUniversitiesResult {
  const residency = params.residency ?? "in_state";
  const zipCoords = params.zip ? lookupTexasZipCoordinates(params.zip) : null;
  const query = params.q?.trim().toLowerCase() ?? "";

  const enriched = universities.map((u) => {
    const distanceMiles =
      zipCoords && u.latitude !== null && u.longitude !== null
        ? haversineDistanceMiles(
            zipCoords.lat,
            zipCoords.lon,
            u.latitude,
            u.longitude
          )
        : null;
    return { ...u, distanceMiles };
  });

  const filtered = enriched.filter((u) => {
    if (query) {
      const haystack = [
        u.name,
        u.alias ?? "",
        u.city,
        u.region,
        u.zip ?? "",
        ...u.programs.map((p) => `${p.category} ${p.programName}`),
      ]
        .join(" ")
        .toLowerCase();
      const tokens = query.split(/\s+/).filter(Boolean);
      if (!tokens.every((t) => haystack.includes(t))) return false;
    }

    if (
      params.institutionTypes &&
      params.institutionTypes.length > 0 &&
      !params.institutionTypes.includes(u.institutionType)
    ) {
      return false;
    }

    if (
      params.ownership &&
      params.ownership.length > 0 &&
      !params.ownership.includes(u.ownership)
    ) {
      return false;
    }

    if (
      params.regions &&
      params.regions.length > 0 &&
      !params.regions.includes(u.region)
    ) {
      return false;
    }

    if (
      params.cities &&
      params.cities.length > 0 &&
      !params.cities.some((c) => c.toLowerCase() === u.city.toLowerCase())
    ) {
      return false;
    }

    if (
      params.campusSettings &&
      params.campusSettings.length > 0 &&
      !params.campusSettings.includes(u.campusSetting)
    ) {
      return false;
    }

    if (
      params.campusSizes &&
      params.campusSizes.length > 0 &&
      !params.campusSizes.includes(u.campusSize)
    ) {
      return false;
    }

    if (params.degreeLevels && params.degreeLevels.length > 0) {
      const matchesDeg =
        params.degreeLevels.includes(u.highestDegree) ||
        params.degreeLevels.includes(u.predominantDeg);
      if (!matchesDeg) return false;
    }

    if (params.majors && params.majors.length > 0) {
      const uniMajors = new Set(u.programs.map((p) => p.category.toLowerCase()));
      const hasMatch = params.majors.some((m) =>
        uniMajors.has(m.toLowerCase())
      );
      if (!hasMatch) return false;
    }

    const activeTuition =
      residency === "in_state"
        ? u.costs.tuitionInState
        : u.costs.tuitionOutOfState ?? u.costs.tuitionInState;

    if (
      params.maxTuition !== undefined &&
      params.maxTuition !== null &&
      params.maxTuition > 0
    ) {
      if (activeTuition === null || activeTuition > params.maxTuition) {
        return false;
      }
    }

    if (
      params.maxNetPrice !== undefined &&
      params.maxNetPrice !== null &&
      params.maxNetPrice > 0
    ) {
      if (
        u.costs.avgNetPriceOverall === null ||
        u.costs.avgNetPriceOverall > params.maxNetPrice
      ) {
        return false;
      }
    }

    if (
      params.minAcceptanceRate !== undefined &&
      params.minAcceptanceRate !== null
    ) {
      if (
        u.metrics.acceptanceRate === null ||
        u.metrics.acceptanceRate < params.minAcceptanceRate
      ) {
        return false;
      }
    }

    if (
      params.maxAcceptanceRate !== undefined &&
      params.maxAcceptanceRate !== null
    ) {
      if (
        u.metrics.acceptanceRate === null ||
        u.metrics.acceptanceRate > params.maxAcceptanceRate
      ) {
        return false;
      }
    }

    if (
      params.minGraduationRate !== undefined &&
      params.minGraduationRate !== null &&
      params.minGraduationRate > 0
    ) {
      if (
        u.metrics.graduationRate6Yr === null ||
        u.metrics.graduationRate6Yr < params.minGraduationRate
      ) {
        return false;
      }
    }

    if (
      params.maxStudentFacultyRatio !== undefined &&
      params.maxStudentFacultyRatio !== null &&
      params.maxStudentFacultyRatio > 0
    ) {
      if (
        u.metrics.studentFacultyRatio === null ||
        u.metrics.studentFacultyRatio > params.maxStudentFacultyRatio
      ) {
        return false;
      }
    }

    if (params.housingOnly && u.housingAvailable !== true) {
      return false;
    }

    if (params.openAdmissionsOnly && u.openAdmissions !== true) {
      return false;
    }

    if (
      params.maxDistanceMiles !== undefined &&
      params.maxDistanceMiles !== null &&
      params.maxDistanceMiles > 0 &&
      zipCoords
    ) {
      if (
        u.distanceMiles === null ||
        u.distanceMiles > params.maxDistanceMiles
      ) {
        return false;
      }
    }

    return true;
  });

  const sortBy = params.sortBy ?? "featured";
  const nullLast = (a: number | null, b: number | null, asc = true) => {
    if (a === null && b === null) return 0;
    if (a === null) return 1;
    if (b === null) return -1;
    return asc ? a - b : b - a;
  };

  filtered.sort((a, b) => {
    const tA =
      residency === "in_state"
        ? a.costs.tuitionInState
        : a.costs.tuitionOutOfState ?? a.costs.tuitionInState;
    const tB =
      residency === "in_state"
        ? b.costs.tuitionInState
        : b.costs.tuitionOutOfState ?? b.costs.tuitionInState;

    switch (sortBy) {
      case "name_asc":
        return a.name.localeCompare(b.name);
      case "tuition_asc":
        return nullLast(tA, tB, true);
      case "tuition_desc":
        return nullLast(tA, tB, false);
      case "net_price_asc":
        return nullLast(
          a.costs.avgNetPriceOverall,
          b.costs.avgNetPriceOverall,
          true
        );
      case "acceptance_asc":
        return nullLast(
          a.metrics.acceptanceRate,
          b.metrics.acceptanceRate,
          true
        );
      case "acceptance_desc":
        return nullLast(
          a.metrics.acceptanceRate,
          b.metrics.acceptanceRate,
          false
        );
      case "graduation_desc":
        return nullLast(
          a.metrics.graduationRate6Yr,
          b.metrics.graduationRate6Yr,
          false
        );
      case "earnings_desc":
        return nullLast(
          a.metrics.medianEarnings10Yr,
          b.metrics.medianEarnings10Yr,
          false
        );
      case "enrollment_desc":
        return nullLast(
          a.metrics.undergradEnrollment,
          b.metrics.undergradEnrollment,
          false
        );
      case "featured":
      default:
        if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
        return nullLast(
          a.metrics.undergradEnrollment,
          b.metrics.undergradEnrollment,
          false
        );
    }
  });

  const pageSize = Math.min(Math.max(params.pageSize ?? 24, 1), 250);
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(params.page ?? 1, 1), totalPages);
  const start = (page - 1) * pageSize;

  return {
    items: filtered.slice(start, start + pageSize),
    total,
    page,
    pageSize,
    totalPages,
  };
}
