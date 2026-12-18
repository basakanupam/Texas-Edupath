import React from "react";
import type { Metadata } from "next";
import { getAvailableFacets } from "@/lib/data/universities";
import { MatchmakerWizard } from "@/components/matching/matchmaker-wizard";

export const metadata: Metadata = {
  title: "AI Matchmaker — Find My Texas University Match",
  description:
    "Take a 5-step questionnaire to get deterministic, explainable Texas university recommendations across academics, affordability, outcomes, location, and campus life.",
};

export default function FindMyMatchPage() {
  const facets = getAvailableFacets();
  return <MatchmakerWizard availableMajors={facets.majors} />;
}
