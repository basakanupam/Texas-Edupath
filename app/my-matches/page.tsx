import React from "react";
import type { Metadata } from "next";
import { getAllUniversities, getDatasetMetadata } from "@/lib/data/universities";
import { MyMatchesClient } from "@/components/matching/my-matches-client";

export const metadata: Metadata = {
  title: "My University Matches",
  description:
    "View your explainable, weighted Texas university recommendations categorized into Best Matches, Best Value, Academic Aspirations, and Additional Options.",
};

export default function MyMatchesPage() {
  const universities = getAllUniversities();
  const meta = getDatasetMetadata();

  return (
    <MyMatchesClient
      universities={universities}
      reportingYear={meta.reportingYear}
    />
  );
}
