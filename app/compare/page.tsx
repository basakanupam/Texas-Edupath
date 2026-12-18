import React, { Suspense } from "react";
import type { Metadata } from "next";
import { getAllUniversities, getDatasetMetadata } from "@/lib/data/universities";
import { CompareClient } from "@/components/comparison/compare-client";

export const metadata: Metadata = {
  title: "Compare Texas Universities Side-by-Side",
  description:
    "Compare up to 4 Texas colleges and universities side-by-side across tuition, IPEDS net price, acceptance rates, graduation rates, earnings, and personalized fit.",
};

export default function ComparePage() {
  const universities = getAllUniversities();
  const meta = getDatasetMetadata();

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-[#94A3B8]">
          Loading Comparison Studio...
        </div>
      }
    >
      <CompareClient
        universities={universities}
        reportingYear={meta.reportingYear}
      />
    </Suspense>
  );
}
