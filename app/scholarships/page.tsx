import React from "react";
import type { Metadata } from "next";
import { VERIFIED_TEXAS_SCHOLARSHIPS } from "@/lib/data/scholarships-verified";
import { ScholarshipsClient } from "@/components/scholarships/scholarships-client";

export const metadata: Metadata = {
  title: "Verified Texas Scholarships & Grants",
  description:
    "Search verified Texas state grants (TEXAS Grant, TEOG, TEG), federal Pell Grant, institutional tuition commitments, and foundation scholarships with official links.",
};

export default function ScholarshipsPage() {
  return <ScholarshipsClient scholarships={VERIFIED_TEXAS_SCHOLARSHIPS} />;
}
