import { NextResponse } from "next/server";
import { runGroundedAdvisor } from "@/lib/ai/advisor";
import { advisorRequestSchema } from "@/lib/validation";
import { checkRateLimit, getClientIdentifier } from "@/lib/auth/rate-limit";

export async function POST(request: Request) {
  const clientId = getClientIdentifier(request);
  const limit = checkRateLimit(`advisor:${clientId}`, 25, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error:
          "Rate limit exceeded for Advisor requests. Please wait a moment and try again.",
      },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = advisorRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid question (2–1500 characters)." },
        { status: 400 }
      );
    }

    const response = await runGroundedAdvisor(
      parsed.data.message,
      parsed.data.history,
      parsed.data.studentContext
    );

    return NextResponse.json(response);
  } catch {
    return NextResponse.json(
      { error: "Advisor could not process your question. Please try again." },
      { status: 500 }
    );
  }
}
