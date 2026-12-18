import fs from "fs";
import path from "path";
import type { UniversityRecord } from "../types";

export {
  filterUniversities,
  type FilteredUniversitiesResult,
} from "./filter-universities";

interface VerifiedDatasetManifest {
  source: {
    code: string;
    name: string;
    publisher: string;
    baseUrl: string;
    ipedsUrl: string;
    thecbUrl: string;
    reportingYear: string;
    refreshedAt: string;
    totalInstitutions: number;
  };
  universities: UniversityRecord[];
}

let cachedManifest: VerifiedDatasetManifest | null = null;

function loadVerifiedManifest(): VerifiedDatasetManifest {
  if (cachedManifest) return cachedManifest;
  const dataPath = path.resolve(
    process.cwd(),
    "data/texas-universities.verified.json"
  );
  if (!fs.existsSync(dataPath)) {
    return {
      source: {
        code: "UNINITIALIZED",
        name: "No ingested dataset found — run npm run data:ingest",
        publisher: "U.S. Department of Education College Scorecard",
        baseUrl: "https://collegescorecard.ed.gov/data/",
        ipedsUrl: "https://nces.ed.gov/ipeds/",
        thecbUrl: "https://www.highered.texas.gov/",
        reportingYear: "Not yet ingested",
        refreshedAt: new Date(0).toISOString(),
        totalInstitutions: 0,
      },
      universities: [],
    };
  }
  const raw = fs.readFileSync(dataPath, "utf-8");
  cachedManifest = JSON.parse(raw) as VerifiedDatasetManifest;
  return cachedManifest;
}

export function getDatasetMetadata() {
  return loadVerifiedManifest().source;
}

export function getAllUniversities(): UniversityRecord[] {
  return loadVerifiedManifest().universities;
}

export function getFeaturedUniversities(limit = 8): UniversityRecord[] {
  const all = getAllUniversities();
  const featured = all.filter((u) => u.isFeatured);
  return featured.slice(0, limit);
}

export function getUniversityBySlug(slug: string): UniversityRecord | null {
  const normalized = slug.trim().toLowerCase();
  return (
    getAllUniversities().find((u) => u.slug.toLowerCase() === normalized) ?? null
  );
}

export function getUniversitiesBySlugs(slugs: string[]): UniversityRecord[] {
  const set = new Set(slugs.map((s) => s.trim().toLowerCase()));
  const all = getAllUniversities();
  return slugs
    .map((slug) => all.find((u) => u.slug.toLowerCase() === slug.toLowerCase()))
    .filter((u): u is UniversityRecord =>
      Boolean(u && set.has(u.slug.toLowerCase()))
    );
}

export function getAvailableFacets() {
  const all = getAllUniversities();
  const cityCounts = new Map<string, number>();
  const regionCounts = new Map<string, number>();
  const majorCounts = new Map<string, number>();
  const typeCounts = new Map<string, number>();

  for (const u of all) {
    cityCounts.set(u.city, (cityCounts.get(u.city) ?? 0) + 1);
    regionCounts.set(u.region, (regionCounts.get(u.region) ?? 0) + 1);
    typeCounts.set(
      u.institutionType,
      (typeCounts.get(u.institutionType) ?? 0) + 1
    );
    const seenMajor = new Set<string>();
    for (const p of u.programs) {
      if (!seenMajor.has(p.category)) {
        seenMajor.add(p.category);
        majorCounts.set(p.category, (majorCounts.get(p.category) ?? 0) + 1);
      }
    }
  }

  return {
    total: all.length,
    cities: Array.from(cityCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({ name, count })),
    regions: Array.from(regionCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({ name, count })),
    majors: Array.from(majorCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({ name, count })),
    institutionTypes: Array.from(typeCounts.entries()).map(([name, count]) => ({
      name,
      count,
    })),
  };
}

export function searchAutocomplete(query: string, limit = 8) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const all = getAllUniversities();
  const scored: Array<{ university: UniversityRecord; score: number }> = [];

  for (const u of all) {
    const nameL = u.name.toLowerCase();
    const aliasL = (u.alias ?? "").toLowerCase();
    const cityL = u.city.toLowerCase();
    let score = 0;
    if (nameL.startsWith(q)) score += 100;
    else if (nameL.includes(q)) score += 70;
    if (aliasL && aliasL.includes(q)) score += 80;
    if (cityL.startsWith(q)) score += 45;
    else if (cityL.includes(q)) score += 25;
    if (u.programs.some((p) => p.category.toLowerCase().includes(q))) {
      score += 20;
    }
    if (score > 0) {
      if (u.isFeatured) score += 15;
      scored.push({ university: u, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.university);
}
