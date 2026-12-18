import React from "react";
import type { Metadata } from "next";
import { getAllUniversities } from "@/lib/data/universities";
import { DashboardClient } from "@/components/dashboard/dashboard-client";

export const metadata: Metadata = {
  title: "Student Dashboard",
  description:
    "Manage your saved Texas universities, application tracker, planning milestones, personalized matches, and student privacy controls.",
};

export default function DashboardPage() {
  const universities = getAllUniversities();
  return <DashboardClient universities={universities} />;
}
