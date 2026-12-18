import React from "react";
import {
  getAvailableFacets,
  getDatasetMetadata,
  getFeaturedUniversities,
} from "@/lib/data/universities";
import { VERIFIED_TEXAS_SCHOLARSHIPS } from "@/lib/data/scholarships-verified";
import { HomeClient } from "@/components/university/home-client";

export default function HomePage() {
  const featured = getFeaturedUniversities(9);
  const facets = getAvailableFacets();
  const metadata = getDatasetMetadata();

  return (
    <HomeClient
      featuredUniversities={featured}
      previewUniversities={featured.slice(0, 3)}
      topMajors={facets.majors}
      scholarships={VERIFIED_TEXAS_SCHOLARSHIPS}
      totalInstitutions={facets.total}
      reportingYear={metadata.reportingYear}
    />
  );
}
