import { describe, expect, it } from "vitest";
import {
  filterUniversities,
  getAllUniversities,
  getDatasetMetadata,
  searchAutocomplete,
} from "@/lib/data/universities";
import { VERIFIED_TEXAS_SCHOLARSHIPS } from "@/lib/data/scholarships-verified";

describe("Authoritative Dataset Validation & Explorer Filters", () => {
  it("contains deduplicated IPEDS UNITIDs and Texas state records with provenance", () => {
    const all = getAllUniversities();
    const meta = getDatasetMetadata();

    expect(all.length).toBeGreaterThan(100);
    expect(meta.code).toBe("COLLEGE_SCORECARD_IPEDS");

    const unitIds = new Set<number>();
    const slugs = new Set<string>();
    for (const u of all) {
      expect(u.state).toBe("TX");
      expect(u.unitId).toBeGreaterThan(0);
      expect(unitIds.has(u.unitId)).toBe(false);
      expect(slugs.has(u.slug)).toBe(false);
      expect(u.sourceUrl).toContain("collegescorecard.ed.gov");
      expect(u.reportingYear.length).toBeGreaterThan(3);
      unitIds.add(u.unitId);
      slugs.add(u.slug);
    }
  });

  it("covers all major Texas institution classifications", () => {
    const all = getAllUniversities();
    const types = new Set(all.map((u) => u.institutionType));
    expect(types.has("PUBLIC_UNIVERSITY")).toBe(true);
    expect(types.has("PRIVATE_NONPROFIT_UNIVERSITY")).toBe(true);
    expect(types.has("COMMUNITY_COLLEGE")).toBe(true);
    expect(types.has("TECHNICAL_COLLEGE")).toBe(true);
  });

  it("filters accurately by institution type, major, net price, and ZIP distance", () => {
    const all = getAllUniversities();
    const res = filterUniversities(all, {
      institutionTypes: ["PUBLIC_UNIVERSITY"],
      majors: ["Computer Science"],
      maxNetPrice: 25000,
      zip: "78701",
      maxDistanceMiles: 200,
      sortBy: "net_price_asc",
    });

    expect(res.total).toBeGreaterThan(0);
    for (const item of res.items) {
      expect(item.institutionType).toBe("PUBLIC_UNIVERSITY");
      expect(item.costs.avgNetPriceOverall).not.toBeNull();
      expect(item.costs.avgNetPriceOverall!).toBeLessThanOrEqual(25000);
      expect(item.distanceMiles).not.toBeNull();
      expect(item.distanceMiles!).toBeLessThanOrEqual(200);
    }
  });

  it("returns relevant autocomplete matches for flagship Texas universities", () => {
    const matches = searchAutocomplete("Rice");
    expect(matches.some((u) => u.name.toLowerCase().includes("rice"))).toBe(true);
  });

  it("validates all scholarship records have official HTTPS links and verification dates", () => {
    expect(VERIFIED_TEXAS_SCHOLARSHIPS.length).toBeGreaterThanOrEqual(10);
    for (const s of VERIFIED_TEXAS_SCHOLARSHIPS) {
      expect(s.officialUrl).toMatch(/^https:\/\//);
      expect(Date.parse(s.verifiedAt)).not.toBeNaN();
      expect(s.provider.length).toBeGreaterThan(2);
    }
  });
});
