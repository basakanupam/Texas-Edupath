import crypto from "crypto";
import { cookies } from "next/headers";

export interface SessionUser {
  id: string;
  email: string;
  displayName: string;
  provider: "supabase" | "local";
}

const COOKIE_NAME = "tx_edupath_session";

function getSessionSecret(): string {
  return (
    process.env.SESSION_SECRET ||
    "texas-edupath-dev-fallback-secret-change-in-production-32chars"
  );
}

export function signSessionPayload(user: SessionUser): string {
  const payload = Buffer.from(
    JSON.stringify({ ...user, iat: Date.now() }),
    "utf-8"
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined): SessionUser | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");

  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return null;
    }
    const decoded = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf-8")
    ) as SessionUser & { iat: number };
    if (!decoded.id || !decoded.email) return null;
    // 14-day max session age
    if (Date.now() - decoded.iat > 14 * 24 * 60 * 60 * 1000) return null;
    return {
      id: decoded.id,
      email: decoded.email,
      displayName: decoded.displayName || decoded.email.split("@")[0],
      provider: decoded.provider || "local",
    };
  } catch {
    return null;
  }
}

export async function getCurrentSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function setSessionCookie(user: SessionUser): Promise<void> {
  const cookieStore = await cookies();
  const signed = signSessionPayload(user);
  cookieStore.set(COOKIE_NAME, signed, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 14 * 24 * 60 * 60,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export function isSupabaseAuthConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}
