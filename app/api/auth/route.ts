import crypto from "crypto";
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import {
  clearSessionCookie,
  getCurrentSessionUser,
  isSupabaseAuthConfigured,
  setSessionCookie,
} from "@/lib/auth/session";
import { authSignInSchema } from "@/lib/validation";
import { checkRateLimit, getClientIdentifier } from "@/lib/auth/rate-limit";

export async function GET() {
  const user = await getCurrentSessionUser();
  return NextResponse.json({
    authenticated: Boolean(user),
    user,
    supabaseConfigured: isSupabaseAuthConfigured(),
  });
}

export async function POST(request: Request) {
  const clientId = getClientIdentifier(request);
  const limit = checkRateLimit(`auth:${clientId}`, 20, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many authentication attempts. Please wait a minute." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = authSignInSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message || "Invalid credentials format.",
        },
        { status: 400 }
      );
    }

    const { email, password, displayName, mode } = parsed.data;

    // Use Supabase Auth when configured
    if (isSupabaseAuthConfigured()) {
      const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      );

      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { display_name: displayName || email.split("@")[0] },
          },
        });
        if (error || !data.user) {
          return NextResponse.json(
            { error: error?.message || "Could not create account." },
            { status: 400 }
          );
        }
        const sessionUser = {
          id: data.user.id,
          email: data.user.email || email,
          displayName: displayName || email.split("@")[0],
          provider: "supabase" as const,
        };
        await setSessionCookie(sessionUser);
        return NextResponse.json({ authenticated: true, user: sessionUser });
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error || !data.user) {
          return NextResponse.json(
            { error: error?.message || "Invalid email or password." },
            { status: 401 }
          );
        }
        const sessionUser = {
          id: data.user.id,
          email: data.user.email || email,
          displayName:
            (data.user.user_metadata?.display_name as string | undefined) ||
            email.split("@")[0],
          provider: "supabase" as const,
        };
        await setSessionCookie(sessionUser);
        return NextResponse.json({ authenticated: true, user: sessionUser });
      }
    }

    // Secure signed HTTP-only cookie fallback when Supabase env vars are not set
    const deterministicId = crypto
      .createHash("sha256")
      .update(email.toLowerCase())
      .digest("hex")
      .slice(0, 24);

    const sessionUser = {
      id: `local_${deterministicId}`,
      email: email.toLowerCase(),
      displayName: displayName || email.split("@")[0],
      provider: "local" as const,
    };

    await setSessionCookie(sessionUser);
    return NextResponse.json({
      authenticated: true,
      user: sessionUser,
      notice:
        "Signed in using secure HTTP-only local session cookie. Configure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to enable Supabase Auth cloud sync.",
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to authenticate right now." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const current = await getCurrentSessionUser();
  if (!current) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }
  try {
    const body = (await request.json()) as { displayName?: string };
    const nextName = (body.displayName || "").trim().slice(0, 60);
    if (!nextName) {
      return NextResponse.json(
        { error: "Please enter a Full Name or Nickname." },
        { status: 400 }
      );
    }
    const updated = { ...current, displayName: nextName };
    await setSessionCookie(updated);
    return NextResponse.json({ authenticated: true, user: updated });
  } catch {
    return NextResponse.json(
      { error: "Unable to update display name." },
      { status: 400 }
    );
  }
}

export async function DELETE() {
  await clearSessionCookie();
  return NextResponse.json({ authenticated: false });
}
