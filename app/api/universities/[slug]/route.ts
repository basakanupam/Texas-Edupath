import { NextResponse } from "next/server";
import { getUniversityBySlug } from "@/lib/data/universities";
import { VERIFIED_TEXAS_SCHOLARSHIPS } from "@/lib/data/scholarships-verified";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const university = getUniversityBySlug(slug);
  if (!university) {
    return NextResponse.json(
      { error: "University not found in verified Texas dataset." },
      { status: 404 }
    );
  }

  const scholarships = VERIFIED_TEXAS_SCHOLARSHIPS.filter(
    (s) => s.universitySlug === university.slug || s.universitySlug === null
  );

  return NextResponse.json({ university, scholarships });
}
