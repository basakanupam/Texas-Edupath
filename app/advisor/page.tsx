import React from "react";
import type { Metadata } from "next";
import { AdvisorClient } from "@/components/advisor/advisor-client";

export const metadata: Metadata = {
  title: "AI Texas College Advisor",
  description:
    "Ask questions about Texas universities, majors, tuition, net price, scholarships, and admissions — grounded in authoritative College Scorecard, IPEDS, and THECB records.",
};

export default function AdvisorPage() {
  return <AdvisorClient />;
}
