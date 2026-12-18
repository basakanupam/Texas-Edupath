import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getUniversityBySlug } from "@/lib/data/universities";
import { VERIFIED_TEXAS_SCHOLARSHIPS } from "@/lib/data/scholarships-verified";
import { UniversityDetailClient } from "@/components/university/university-detail-client";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const university = getUniversityBySlug(slug);
  if (!university) {
    return { title: "Institution Not Found" };
  }
  return {
    title: `${university.name} (${university.city}, TX)`,
    description:
      university.overview ||
      `Explore verified tuition, average net price, acceptance rate, graduation rate, and academic programs for ${university.name} in ${university.city}, Texas.`,
  };
}

export default async function UniversityDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const university = getUniversityBySlug(slug);
  if (!university) {
    notFound();
  }

  const relevantScholarships = VERIFIED_TEXAS_SCHOLARSHIPS.filter(
    (s) => s.universitySlug === university.slug || s.universitySlug === null
  );

  return (
    <UniversityDetailClient
      university={university}
      scholarships={relevantScholarships}
    />
  );
}
