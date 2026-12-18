"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  BookmarkCheck,
  ClipboardList,
  Sparkles,
  Scale,
  Download,
  Trash2,
  LogOut,
  LogIn,
  ShieldCheck,
  CheckSquare,
  Square,
  Plus,
  Calendar,
} from "lucide-react";
import type { ApplicationStatus, UniversityRecord } from "@/lib/types";
import { generateMatchRecommendations } from "@/lib/matching/scoring-engine";
import { useStudentStore } from "@/components/providers/student-store";
import { formatCurrency, formatPercent } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, ProgressBar, Select } from "@/components/ui/card";

const APP_STATUSES: ApplicationStatus[] = [
  "RESEARCHING",
  "PLANNING",
  "IN_PROGRESS",
  "SUBMITTED",
  "ACCEPTED",
  "WAITLISTED",
  "DEFERRED",
  "DECIDED",
];

const TEXAS_MILESTONES = [
  {
    id: "m1",
    date: "August 1",
    label: "ApplyTexas & Common App open for fall admission",
  },
  {
    id: "m2",
    date: "October 1",
    label: "FAFSA & TASFA financial aid applications open",
  },
  {
    id: "m3",
    date: "Oct 15 – Dec 1",
    label: "Early Action & Priority Merit Deadlines (verify campus portals)",
  },
  {
    id: "m4",
    date: "January 15",
    label: "Texas Priority Financial Aid Deadline (TEXAS Grant & Promise Aid)",
  },
  {
    id: "m5",
    date: "May 1",
    label: "National College Decision Day & housing deposit confirmation",
  },
];

export function DashboardClient({
  universities,
}: {
  universities: UniversityRecord[];
}) {
  const {
    user,
    refreshAuth,
    signOut,
    savedSlugs,
    toggleSaved,
    compareSlugs,
    toggleCompare,
    profile,
    setProfile,
    applications,
    upsertApplication,
    removeApplication,
    exportLocalData,
    purgeAllLocalData,
  } = useStudentStore();

  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [nameInput, setNameInput] = useState(user?.displayName ?? "");
  const [savingName, setSavingName] = useState(false);

  React.useEffect(() => {
    if (user?.displayName) setNameInput(user.displayName);
  }, [user?.displayName]);

  const handleSaveDisplayName = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nameInput.trim();
    if (!cleaned || !user) return;
    setSavingName(true);
    try {
      const res = await fetch("/api/auth", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName: cleaned }),
      });
      if (res.ok) {
        try {
          const map = JSON.parse(
            localStorage.getItem("tx_edupath_names_v1") || "{}"
          ) as Record<string, string>;
          map[user.email.toLowerCase()] = cleaned;
          localStorage.setItem("tx_edupath_names_v1", JSON.stringify(map));
        } catch {}
        await refreshAuth();
        setStatusMessage(`Display name updated to "${cleaned}".`);
      }
    } finally {
      setSavingName(false);
    }
  };

  const savedUnis = useMemo(
    () =>
      savedSlugs
        .map((s) => universities.find((u) => u.slug === s))
        .filter((u): u is UniversityRecord => Boolean(u)),
    [savedSlugs, universities]
  );

  const topMatches = useMemo(
    () => generateMatchRecommendations(universities, profile, 6).all.slice(0, 4),
    [universities, profile]
  );

  const overallAppProgress = useMemo(() => {
    if (applications.length === 0) return 0;
    const totalChecks = applications.reduce(
      (sum, a) => sum + a.checklist.length,
      0
    );
    const doneChecks = applications.reduce(
      (sum, a) => sum + a.checklist.filter((c) => c.completed).length,
      0
    );
    return totalChecks > 0 ? Math.round((doneChecks / totalChecks) * 100) : 0;
  }, [applications]);

  const handleExport = async () => {
    const json = exportLocalData();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `texas-edupath-data-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMessage("Your personal planning data has been exported as JSON.");
  };

  const handleDeleteAll = async () => {
    if (user) {
      await fetch("/api/student/privacy", { method: "DELETE" });
      await signOut();
    }
    purgeAllLocalData();
    setStatusMessage(
      "All local profile data, saved schools, and session cookies have been permanently cleared."
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <Badge variant={user ? "emerald" : "cyan"} className="mb-2">
            {user ? `Signed in as ${user.email}` : "Guest Planning Workspace"}
          </Badge>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#F8FAFC]">
            {user ? `${user.displayName}'s Dashboard` : "Student Dashboard"}
          </h1>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Manage your saved Texas universities, application checklists,
            personalized matches, and privacy controls.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {user ? (
            <Button type="button" variant="secondary" size="sm" onClick={signOut}>
              <LogOut className="h-4 w-4" />
              Sign Out
            </Button>
          ) : (
            <Button asChild variant="primary" size="sm">
              <Link href="/sign-in">
                <LogIn className="h-4 w-4" />
                Sign In to Sync Session
              </Link>
            </Button>
          )}
          <Button asChild variant="outline" size="sm">
            <Link href="/find-my-match">
              <Sparkles className="h-4 w-4 text-[#22D3EE]" />
              Update Match Profile
            </Link>
          </Button>
        </div>
      </div>

      {statusMessage && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
          {statusMessage}
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="glass-card p-5">
          <p className="text-xs text-[#94A3B8]">Saved Universities</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#22D3EE]">
            {savedUnis.length}
          </p>
        </div>
        <div className="glass-card p-5">
          <p className="text-xs text-[#94A3B8]">Comparison Shortlist</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#C4B5FD]">
            {compareSlugs.length} / 4
          </p>
        </div>
        <div className="glass-card p-5">
          <p className="text-xs text-[#94A3B8]">Tracked Applications</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#F8FAFC]">
            {applications.length}
          </p>
        </div>
        <div className="glass-card p-5 space-y-2">
          <div className="flex justify-between text-xs">
            <span className="text-[#94A3B8]">Checklist Progress</span>
            <span className="font-bold text-emerald-300">
              {overallAppProgress}%
            </span>
          </div>
          <ProgressBar value={overallAppProgress} label="Checklist progress" />
        </div>
      </div>

      {/* Editable Quick Profile + Texas Planning Milestones */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 glass-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
              Editable Student Profile
            </h2>
            <Badge variant="slate">Private — Never Public</Badge>
          </div>
          {user && (
            <form
              onSubmit={handleSaveDisplayName}
              className="flex flex-col sm:flex-row sm:items-end gap-2.5 pb-3 border-b border-slate-800"
            >
              <div className="flex-1">
                <label className="block text-xs text-[#94A3B8] mb-1">
                  Full Name or Nickname (shown in top right)
                </label>
                <Input
                  type="text"
                  maxLength={60}
                  placeholder="Enter your Full Name or Nickname"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                />
              </div>
              <Button
                type="submit"
                variant="secondary"
                size="md"
                disabled={savingName || !nameInput.trim()}
              >
                {savingName ? "Saving..." : "Update Name"}
              </Button>
            </form>
          )}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs text-[#94A3B8] mb-1">Grade</label>
              <Select
                value={profile.gradeLevel}
                onChange={(e) =>
                  setProfile({ ...profile, gradeLevel: e.target.value })
                }
              >
                <option value="9th Grade">9th Grade</option>
                <option value="10th Grade">10th Grade</option>
                <option value="11th Grade">11th Grade</option>
                <option value="12th Grade">12th Grade</option>
                <option value="Community College Transfer">Transfer</option>
              </Select>
            </div>
            <div>
              <label className="block text-xs text-[#94A3B8] mb-1">
                Annual Budget ($)
              </label>
              <Input
                type="number"
                step={1000}
                value={profile.annualBudget ?? ""}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    annualBudget: e.target.value ? Number(e.target.value) : null,
                  })
                }
              />
            </div>
            <div>
              <label className="block text-xs text-[#94A3B8] mb-1">
                Texas Residency
              </label>
              <Select
                value={profile.texasResident ? "tx" : "oos"}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    texasResident: e.target.value === "tx",
                  })
                }
              >
                <option value="tx">Texas Resident</option>
                <option value="oos">Out-of-State</option>
              </Select>
            </div>
          </div>
          <p className="text-xs text-[#94A3B8]">
            Preferred Majors:{" "}
            <strong className="text-[#F8FAFC]">
              {profile.preferredMajors.length > 0
                ? profile.preferredMajors.join(", ")
                : "Not set yet — visit Find My Match"}
            </strong>
          </p>
        </div>

        <div className="lg:col-span-5 glass-card p-6 space-y-3">
          <h2 className="font-display text-lg font-bold text-[#F8FAFC] flex items-center gap-2">
            <Calendar className="h-5 w-5 text-[#22D3EE]" />
            Texas Admissions Milestones
          </h2>
          <ul className="space-y-2.5 text-xs">
            {TEXAS_MILESTONES.map((m) => (
              <li
                key={m.id}
                className="flex items-start gap-2.5 rounded-xl bg-[#0B1221] border border-slate-800 p-2.5"
              >
                <span className="shrink-0 rounded-lg bg-[#22D3EE]/15 px-2 py-0.5 font-semibold text-[#22D3EE]">
                  {m.date}
                </span>
                <span className="text-slate-300">{m.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Application Status Tracker */}
      <section className="glass-card p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-[#F8FAFC] flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-[#8B5CF6]" />
              Application Status Tracker
            </h2>
            <p className="text-xs text-[#94A3B8]">
              Track status, campus deadlines, and ApplyTexas/FAFSA tasks for
              each school on your list.
            </p>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/universities">
              <Plus className="h-3.5 w-3.5" />
              Add Campus from Explorer
            </Link>
          </Button>
        </div>

        {applications.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-700 bg-[#0B1221]/60 p-8 text-center space-y-3">
            <p className="text-sm text-[#94A3B8]">
              No applications tracked yet. Save a Texas university or click
              &ldquo;Track Application&rdquo; on any campus profile.
            </p>
            {savedUnis.length > 0 && (
              <div className="flex flex-wrap justify-center gap-2">
                {savedUnis.slice(0, 3).map((u) => (
                  <Button
                    key={u.slug}
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      upsertApplication(u.slug, u.name, { status: "PLANNING" })
                    }
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Track {u.name}
                  </Button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {applications.map((app) => {
              const done = app.checklist.filter((c) => c.completed).length;
              const pct = Math.round((done / app.checklist.length) * 100);
              return (
                <div
                  key={app.id}
                  className="rounded-2xl border border-slate-800 bg-[#0B1221] p-5 space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <Link
                        href={`/universities/${app.universitySlug}`}
                        className="font-display text-base font-bold text-[#F8FAFC] hover:text-[#22D3EE]"
                      >
                        {app.universityName}
                      </Link>
                      <p className="text-[11px] text-[#94A3B8] mt-0.5">
                        {done}/{app.checklist.length} tasks completed ({pct}%)
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeApplication(app.universitySlug)}
                      aria-label={`Remove ${app.universityName} from tracker`}
                      className="text-xs text-[#94A3B8] hover:text-rose-400 cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] text-[#94A3B8] mb-1">
                        Status
                      </label>
                      <Select
                        value={app.status}
                        onChange={(e) =>
                          upsertApplication(
                            app.universitySlug,
                            app.universityName,
                            { status: e.target.value as ApplicationStatus }
                          )
                        }
                      >
                        {APP_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st.replace("_", " ")}
                          </option>
                        ))}
                      </Select>
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#94A3B8] mb-1">
                        Target Deadline
                      </label>
                      <Input
                        type="date"
                        value={app.deadlineDate ?? ""}
                        onChange={(e) =>
                          upsertApplication(
                            app.universitySlug,
                            app.universityName,
                            { deadlineDate: e.target.value || null }
                          )
                        }
                      />
                    </div>
                  </div>

                  <ProgressBar value={pct} />

                  <ul className="space-y-2">
                    {app.checklist.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => {
                            const updated = app.checklist.map((c) =>
                              c.id === item.id
                                ? { ...c, completed: !c.completed }
                                : c
                            );
                            upsertApplication(
                              app.universitySlug,
                              app.universityName,
                              { checklist: updated }
                            );
                          }}
                          className="flex items-center gap-2 text-left text-xs text-slate-300 hover:text-[#F8FAFC] cursor-pointer"
                        >
                          {item.completed ? (
                            <CheckSquare className="h-4 w-4 text-emerald-400 shrink-0" />
                          ) : (
                            <Square className="h-4 w-4 text-slate-500 shrink-0" />
                          )}
                          <span
                            className={
                              item.completed ? "line-through text-slate-500" : ""
                            }
                          >
                            {item.label}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Saved Universities + Top Matches */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="glass-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#F8FAFC] flex items-center gap-2">
              <BookmarkCheck className="h-5 w-5 text-[#22D3EE]" />
              Saved Universities ({savedUnis.length})
            </h2>
            <Button asChild variant="ghost" size="sm">
              <Link href="/compare">
                <Scale className="h-3.5 w-3.5" />
                Compare Shortlist
              </Link>
            </Button>
          </div>

          {savedUnis.length === 0 ? (
            <p className="text-sm text-[#94A3B8] py-4">
              You haven&apos;t saved any Texas universities yet. Explore the{" "}
              <Link href="/universities" className="text-[#22D3EE] underline">
                directory
              </Link>{" "}
              to bookmark campuses.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {savedUnis.map((u) => (
                <li
                  key={u.slug}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#0B1221] p-3.5"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/universities/${u.slug}`}
                      className="text-sm font-semibold text-[#F8FAFC] hover:text-[#22D3EE] truncate block"
                    >
                      {u.name}
                    </Link>
                    <p className="text-xs text-[#94A3B8]">
                      {u.city}, TX · Net Price:{" "}
                      {formatCurrency(u.costs.avgNetPriceOverall)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleCompare(u.slug)}
                    >
                      Compare
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        upsertApplication(u.slug, u.name, { status: "PLANNING" })
                      }
                    >
                      Track
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleSaved(u.slug)}
                    >
                      Remove
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="glass-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#F8FAFC] flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-[#8B5CF6]" />
              Top Personalized Matches
            </h2>
            <Button asChild variant="ghost" size="sm">
              <Link href="/my-matches">See All Matches</Link>
            </Button>
          </div>
          <ul className="space-y-2.5">
            {topMatches.map((m) => (
              <li
                key={m.university.slug}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#0B1221] p-3.5"
              >
                <div className="min-w-0">
                  <Link
                    href={`/universities/${m.university.slug}`}
                    className="text-sm font-semibold text-[#F8FAFC] hover:text-[#22D3EE] truncate block"
                  >
                    {m.university.name}
                  </Link>
                  <p className="text-xs text-[#94A3B8]">
                    {m.university.city}, TX · Est. Cost:{" "}
                    {formatCurrency(m.estimatedAnnualCost)} · Grad:{" "}
                    {formatPercent(m.university.metrics.graduationRate6Yr, 0)}
                  </p>
                </div>
                <span className="shrink-0 rounded-xl border border-[#22D3EE]/35 bg-[#172033] px-2.5 py-1 text-xs font-bold text-[#22D3EE]">
                  {m.overallScore} Fit
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Privacy, Data Export & Deletion Controls */}
      <section className="rounded-2xl border border-slate-700/60 bg-[#0B1221] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <h2 className="font-display text-base font-bold text-[#F8FAFC]">
              Student Privacy & Data Ownership
            </h2>
            <p className="text-xs text-[#94A3B8] mt-0.5 max-w-2xl">
              Your academic metrics (GPA, SAT/ACT, class rank) are never shared
              publicly. You can export a full JSON copy of your planning data or
              permanently delete all stored records at any time.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button type="button" variant="secondary" size="sm" onClick={handleExport}>
            <Download className="h-4 w-4" />
            Export My Data
          </Button>
          <Button type="button" variant="danger" size="sm" onClick={handleDeleteAll}>
            <Trash2 className="h-4 w-4" />
            Delete All Data
          </Button>
        </div>
      </section>
    </div>
  );
}
