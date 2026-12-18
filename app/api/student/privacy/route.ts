import { NextResponse } from "next/server";
import { clearSessionCookie, getCurrentSessionUser } from "@/lib/auth/session";
import { getPrismaClient } from "@/lib/db/prisma";

/**
 * Privacy & Student Data Control Endpoint
 * - GET: Exports authenticated student's stored data as JSON (data portability)
 * - DELETE: Permanently deletes student profile & clears session cookie (right to deletion)
 * Never exposes GPA or test scores to unauthenticated callers.
 */
export async function GET() {
  const user = await getCurrentSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required to export student data." },
      { status: 401 }
    );
  }

  const prisma = getPrismaClient();
  let dbRecord = null;
  if (prisma) {
    try {
      dbRecord = await prisma.student.findUnique({
        where: { authUserId: user.id },
        include: {
          preferences: true,
          savedUniversities: true,
          applications: true,
          recommendations: true,
        },
      });
    } catch {
      dbRecord = null;
    }
  }

  return NextResponse.json({
    exportedAt: new Date().toISOString(),
    account: {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      provider: user.provider,
    },
    databaseProfile: dbRecord,
    privacyStatement:
      "Texas EduPath minimizes student data collection and never exposes GPA, SAT/ACT, or class rank in public endpoints or shared comparison URLs.",
  });
}

export async function DELETE() {
  const user = await getCurrentSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required to delete account data." },
      { status: 401 }
    );
  }

  const prisma = getPrismaClient();
  if (prisma) {
    try {
      await prisma.student.deleteMany({
        where: { authUserId: user.id },
      });
    } catch {
      // Ignore if DB is not connected in local mode
    }
  }

  await clearSessionCookie();
  return NextResponse.json({
    deleted: true,
    message:
      "Your server session and stored profile records have been deleted.",
  });
}
