"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, LogIn, UserPlus, GraduationCap } from "lucide-react";
import { useStudentStore } from "@/components/providers/student-store";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/card";

export function SignInClient() {
  const router = useRouter();
  const { refreshAuth, supabaseConfigured } = useStudentStore();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const cleanedName = displayName.trim();
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          displayName: cleanedName || undefined,
          mode,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed.");
        return;
      }
      if (cleanedName) {
        try {
          const map = JSON.parse(
            localStorage.getItem("tx_edupath_names_v1") || "{}"
          ) as Record<string, string>;
          map[email.trim().toLowerCase()] = cleanedName;
          localStorage.setItem("tx_edupath_names_v1", JSON.stringify(map));
        } catch {}
      }
      await refreshAuth();
      router.push("/dashboard");
    } catch {
      setError("Network error while signing in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="glass-panel rounded-[22px] p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#22D3EE] via-[#60A5FA] to-[#8B5CF6] shadow-lg shadow-[#22D3EE]/20">
            <GraduationCap className="h-6 w-6 text-[#080D18]" />
          </div>
          <h1 className="font-display text-2xl font-extrabold text-[#F8FAFC]">
            {mode === "signin"
              ? "Sign In to Texas EduPath"
              : "Create Student Account"}
          </h1>
          <p className="text-xs text-[#94A3B8]">
            Save universities, track ApplyTexas & Common App deadlines, and
            manage your privacy controls.
          </p>
          <Badge variant={supabaseConfigured ? "emerald" : "cyan"}>
            {supabaseConfigured
              ? "Supabase Auth Connected"
              : "Secure HTTP-Only Session Mode"}
          </Badge>
        </div>

        <div className="grid grid-cols-2 rounded-xl border border-slate-800 bg-[#0B1221] p-1">
          <button
            type="button"
            onClick={() => setMode("signin")}
            className={`rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
              mode === "signin"
                ? "bg-[#172033] text-[#22D3EE]"
                : "text-[#94A3B8]"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode("signup")}
            className={`rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
              mode === "signup"
                ? "bg-[#172033] text-[#22D3EE]"
                : "text-[#94A3B8]"
            }`}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
              Full Name or Nickname{" "}
              {mode === "signin" && (
                <span className="text-slate-500">(shown in top right)</span>
              )}
            </label>
            <Input
              type="text"
              required={mode === "signup"}
              placeholder="e.g. Maya Patel or Maya"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
              Email Address
            </label>
            <Input
              type="email"
              required
              autoComplete="email"
              placeholder="student@example.edu"
              value={email}
              onChange={(e) => {
                const nextEmail = e.target.value;
                setEmail(nextEmail);
                if (!displayName) {
                  try {
                    const map = JSON.parse(
                      localStorage.getItem("tx_edupath_names_v1") || "{}"
                    ) as Record<string, string>;
                    const saved = map[nextEmail.trim().toLowerCase()];
                    if (saved) setDisplayName(saved);
                  } catch {}
                }
              }}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
              Password (minimum 6 characters)
            </label>
            <Input
              type="password"
              required
              minLength={6}
              autoComplete={
                mode === "signin" ? "current-password" : "new-password"
              }
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300"
            >
              {error}
            </div>
          )}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={loading}
            className="w-full"
          >
            {mode === "signin" ? (
              <LogIn className="h-4 w-4" />
            ) : (
              <UserPlus className="h-4 w-4" />
            )}
            {loading
              ? "Authenticating..."
              : mode === "signin"
                ? "Sign In"
                : "Create Student Account"}
          </Button>
        </form>

        <div className="rounded-xl border border-slate-800 bg-[#0B1221] p-3.5 flex items-start gap-2.5 text-[11px] leading-relaxed text-[#94A3B8]">
          <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
          <span>
            <strong>Student & Minor Privacy Notice:</strong> We minimize data
            collection. GPA, SAT/ACT, and class rank are optional, strictly
            private, never shared publicly, and can be exported or deleted
            anytime from your Student Dashboard.
          </span>
        </div>
      </div>
    </div>
  );
}
