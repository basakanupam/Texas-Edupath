import React, { Suspense } from "react";
import type { Metadata } from "next";
import {
  getAllUniversities,
  getAvailableFacets,
  getDatasetMetadata,
} from "@/lib/data/universities";
import { ExplorerClient } from "@/components/university/explorer-client";

export const metadata: Metadata = {
  title: "Explore Texas Universities",
  description:
    "Search and filter Texas public universities, private colleges, community colleges, and technical institutes by major, tuition, net price, acceptance rate, graduation rate, and ZIP distance.",
};

export default function UniversitiesPage() {
  const universities = getAllUniversities();
  const facets = getAvailableFacets();
  const meta = getDatasetMetadata();

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-[#94A3B8]">
          Loading Texas University Explorer...
        </div>
      }
    >
      <ExplorerClient
        initialUniversities={universities}
        availableMajors={facets.majors}
        reportingYear={meta.reportingYear}
      />
    </Suspense>
  );
}
