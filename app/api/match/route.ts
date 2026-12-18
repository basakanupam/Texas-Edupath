import { NextResponse } from "next/server";
import { getAllUniversities, getDatasetMetadata } from "@/lib/data/universities";
import { generateMatchRecommendations } from "@/lib/matching/scoring-engine";
import { studentMatchProfileSchema } from "@/lib/validation";
import { checkRateLimit, getClientIdentifier } from "@/lib/auth/rate-limit";

export async function POST(request: Request) {
  const clientId = getClientIdentifier(request);
  const limit = checkRateLimit(`match:${clientId}`, 60, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many matching requests. Please try again in a minute." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = studentMatchProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid student profile data.",
          details: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const universities = getAllUniversities();
    const result = generateMatchRecommendations(universities, parsed.data, 40);

    return NextResponse.json({
      ...result,
      disclaimer:
        "Match scores (0–100) measure preference and data alignment using deterministic weighted criteria. A match score is NOT an admission probability and never guarantees admission.",
      metadata: getDatasetMetadata(),
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to process match request." },
      { status: 400 }
    );
  }
}
