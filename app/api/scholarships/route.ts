import { NextRequest, NextResponse } from "next/server";
import { VERIFIED_TEXAS_SCHOLARSHIPS } from "@/lib/data/scholarships-verified";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim().toLowerCase();
  const institution = (searchParams.get("institution") || "").trim().toLowerCase();
  const major = (searchParams.get("major") || "").trim().toLowerCase();
  const needBased = searchParams.get("needBased") === "true";
  const meritBased = searchParams.get("meritBased") === "true";
  const texasOnly = searchParams.get("texasOnly") === "true";
  const deadlineMonth = searchParams.get("deadlineMonth")
    ? Number(searchParams.get("deadlineMonth"))
    : null;
  const minAmount = searchParams.get("minAmount")
    ? Number(searchParams.get("minAmount"))
    : null;

  const filtered = VERIFIED_TEXAS_SCHOLARSHIPS.filter((s) => {
    if (q) {
      const hay = `${s.name} ${s.provider} ${s.universityName ?? ""} ${s.eligibilitySummary} ${s.amountDisplay}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (institution && institution !== "all") {
      if (institution === "statewide") {
        if (s.universitySlug !== null) return false;
      } else if (
        s.universitySlug !== institution &&
        !(s.universityName ?? "").toLowerCase().includes(institution)
      ) {
        return false;
      }
    }
    if (major && major !== "all") {
      const matchesMajor = s.eligibleMajors.some(
        (m) => m.toLowerCase() === "all majors" || m.toLowerCase().includes(major)
      );
      if (!matchesMajor) return false;
    }
    if (needBased && !s.financialNeedBased) return false;
    if (meritBased && !s.meritBased) return false;
    if (texasOnly && !s.residencyRequired.toLowerCase().includes("texas")) {
      return false;
    }
    if (deadlineMonth && s.deadlineMonth !== deadlineMonth) return false;
    if (minAmount && minAmount > 0) {
      const maxVal = s.amountMax ?? s.amountMin;
      // Keep "Full tuition" / last-dollar guarantees when filtering by minAmount, exclude lower fixed caps
      if (maxVal !== null && maxVal < minAmount) return false;
    }
    return true;
  });

  return NextResponse.json({
    total: filtered.length,
    scholarships: filtered,
  });
}
