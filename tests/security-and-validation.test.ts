import { describe, expect, it } from "vitest";
import {
  signSessionPayload,
  verifySessionToken,
} from "@/lib/auth/session";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import {
  authSignInSchema,
  studentMatchProfileSchema,
} from "@/lib/validation";
import { runGroundedAdvisor } from "@/lib/ai/advisor";

describe("Security, Access Controls, Validation & Grounded Advisor", () => {
  it("signs and verifies session cookies and rejects tampered tokens", () => {
    const token = signSessionPayload({
      id: "usr_123",
      email: "student@texas.edu",
      displayName: "Maya",
      provider: "local",
    });

    const verified = verifySessionToken(token);
    expect(verified).not.toBeNull();
    expect(verified?.email).toBe("student@texas.edu");

    // Tamper payload
    const [payload, sig] = token.split(".");
    const tampered = `${payload}x.${sig}`;
    expect(verifySessionToken(tampered)).toBeNull();
    expect(verifySessionToken("invalid.token.value")).toBeNull();
    expect(verifySessionToken(undefined)).toBeNull();
  });

  it("enforces rate limiting per client key", () => {
    const key = `test-client-${Date.now()}`;
    expect(checkRateLimit(key, 2, 10_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 10_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 10_000).allowed).toBe(false);
  });

  it("rejects out-of-range GPA, SAT, ZIP, and invalid auth credentials via Zod", () => {
    const badProfile = studentMatchProfileSchema.safeParse({
      gpa: 9.5,
      satScore: 2400,
      studentZip: "ABCDE",
    });
    expect(badProfile.success).toBe(false);

    const badAuth = authSignInSchema.safeParse({
      email: "not-an-email",
      password: "123",
    });
    expect(badAuth.success).toBe(false);
  });

  it("runs grounded retrieval advisor cleanly without an LLM API key and returns official citations", async () => {
    const response = await runGroundedAdvisor(
      "Compare UT Austin and Texas A&M for engineering",
      [],
      { texasResident: true, annualBudget: 25000 }
    );

    expect(response.mode).toBe("grounded_retrieval");
    expect(response.answer.length).toBeGreaterThan(80);
    expect(response.citations.length).toBeGreaterThan(0);
    expect(
      response.citations.every((c) => c.url.startsWith("https://"))
    ).toBe(true);
    expect(response.matchedUniversities.length).toBeGreaterThan(0);
  });
});
