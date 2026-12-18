"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type {
  ApplicationStatus,
  StudentApplicationRecord,
  StudentMatchProfile,
} from "@/lib/types";
import { DEFAULT_PRIORITY_WEIGHTS } from "@/lib/matching/scoring-engine";

export interface AuthUserState {
  id: string;
  email: string;
  displayName: string;
  provider: "supabase" | "local";
}

export const DEFAULT_MATCH_PROFILE: StudentMatchProfile = {
  gradeLevel: "11th Grade",
  gpa: null,
  gpaScale: 4.0,
  satScore: null,
  actScore: null,
  classRankPercentile: null,
  preferredMajors: [],
  careerInterests: [],
  annualBudget: 25000,
  texasResident: true,
  needsFinancialAid: true,
  familyIncomeBracket: "unspecified",
  preferredCities: [],
  preferredRegions: [],
  studentZip: "",
  maxDistanceMiles: null,
  campusSizes: [],
  institutionTypes: [],
  campusSettings: [],
  housingPreference: "Flexible",
  weights: { ...DEFAULT_PRIORITY_WEIGHTS },
};

interface StudentStoreContextValue {
  user: AuthUserState | null;
  authLoading: boolean;
  supabaseConfigured: boolean;
  refreshAuth: () => Promise<void>;
  signOut: () => Promise<void>;
  savedSlugs: string[];
  toggleSaved: (slug: string) => void;
  isSaved: (slug: string) => boolean;
  compareSlugs: string[];
  toggleCompare: (slug: string) => { added: boolean; limitReached: boolean };
  setCompareSlugs: (slugs: string[]) => void;
  isCompared: (slug: string) => boolean;
  clearCompare: () => void;
  profile: StudentMatchProfile;
  setProfile: (next: StudentMatchProfile) => void;
  hasCompletedMatch: boolean;
  markMatchCompleted: () => void;
  applications: StudentApplicationRecord[];
  upsertApplication: (
    slug: string,
    universityName: string,
    patch?: Partial<StudentApplicationRecord>
  ) => void;
  removeApplication: (slug: string) => void;
  exportLocalData: () => string;
  purgeAllLocalData: () => void;
}

const STORAGE_KEYS = {
  saved: "tx_edupath_saved_v1",
  compare: "tx_edupath_compare_v1",
  profile: "tx_edupath_profile_v1",
  matchDone: "tx_edupath_match_done_v1",
  apps: "tx_edupath_apps_v1",
};

const StudentStoreContext = createContext<StudentStoreContextValue | null>(
  null
);

const DEFAULT_CHECKLIST = [
  { id: "portal", label: "Create ApplyTexas / Common App account", completed: false },
  { id: "transcript", label: "Request official high school transcript", completed: false },
  { id: "essay", label: "Complete required essays & short answers", completed: false },
  { id: "fafsa", label: "Submit FAFSA or TASFA (target Jan 15 TX priority)", completed: false },
  { id: "scholarships", label: "Submit institutional scholarship forms", completed: false },
];

export function StudentStoreProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<AuthUserState | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [supabaseConfigured, setSupabaseConfigured] = useState(false);

  const [savedSlugs, setSavedSlugs] = useState<string[]>([]);
  const [compareSlugs, setCompareSlugsState] = useState<string[]>([]);
  const [profile, setProfileState] = useState<StudentMatchProfile>(
    DEFAULT_MATCH_PROFILE
  );
  const [hasCompletedMatch, setHasCompletedMatch] = useState(false);
  const [applications, setApplications] = useState<StudentApplicationRecord[]>(
    []
  );
  const [hydrated, setHydrated] = useState(false);

  const refreshAuth = useCallback(async () => {
    try {
      const res = await fetch("/api/auth", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as {
          authenticated: boolean;
          user: AuthUserState | null;
          supabaseConfigured: boolean;
        };
        setUser(data.authenticated ? data.user : null);
        setSupabaseConfigured(Boolean(data.supabaseConfigured));
      }
    } catch {
      // Keep current state
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAuth();
    try {
      const rawSaved = localStorage.getItem(STORAGE_KEYS.saved);
      if (rawSaved) setSavedSlugs(JSON.parse(rawSaved));
      const rawCompare = localStorage.getItem(STORAGE_KEYS.compare);
      if (rawCompare) setCompareSlugsState(JSON.parse(rawCompare));
      const rawProfile = localStorage.getItem(STORAGE_KEYS.profile);
      if (rawProfile) {
        setProfileState({
          ...DEFAULT_MATCH_PROFILE,
          ...JSON.parse(rawProfile),
        });
      }
      const rawDone = localStorage.getItem(STORAGE_KEYS.matchDone);
      if (rawDone === "true") setHasCompletedMatch(true);
      const rawApps = localStorage.getItem(STORAGE_KEYS.apps);
      if (rawApps) setApplications(JSON.parse(rawApps));
    } catch {
      // Ignore corrupted localStorage
    }
    setHydrated(true);
  }, [refreshAuth]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEYS.saved, JSON.stringify(savedSlugs));
    } catch {}
  }, [savedSlugs, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEYS.compare, JSON.stringify(compareSlugs));
    } catch {}
  }, [compareSlugs, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
    } catch {}
  }, [profile, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEYS.apps, JSON.stringify(applications));
    } catch {}
  }, [applications, hydrated]);

  const signOut = useCallback(async () => {
    await fetch("/api/auth", { method: "DELETE" });
    setUser(null);
  }, []);

  const toggleSaved = useCallback((slug: string) => {
    setSavedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  }, []);

  const isSaved = useCallback(
    (slug: string) => savedSlugs.includes(slug),
    [savedSlugs]
  );

  const toggleCompare = useCallback(
    (slug: string): { added: boolean; limitReached: boolean } => {
      let result = { added: false, limitReached: false };
      setCompareSlugsState((prev) => {
        if (prev.includes(slug)) {
          result = { added: false, limitReached: false };
          return prev.filter((s) => s !== slug);
        }
        if (prev.length >= 4) {
          result = { added: false, limitReached: true };
          return prev;
        }
        result = { added: true, limitReached: false };
        return [...prev, slug];
      });
      return result;
    },
    []
  );

  const setCompareSlugs = useCallback((slugs: string[]) => {
    setCompareSlugsState(Array.from(new Set(slugs)).slice(0, 4));
  }, []);

  const isCompared = useCallback(
    (slug: string) => compareSlugs.includes(slug),
    [compareSlugs]
  );

  const clearCompare = useCallback(() => setCompareSlugsState([]), []);

  const setProfile = useCallback((next: StudentMatchProfile) => {
    setProfileState(next);
  }, []);

  const markMatchCompleted = useCallback(() => {
    setHasCompletedMatch(true);
    try {
      localStorage.setItem(STORAGE_KEYS.matchDone, "true");
    } catch {}
  }, []);

  const upsertApplication = useCallback(
    (
      slug: string,
      universityName: string,
      patch?: Partial<StudentApplicationRecord>
    ) => {
      setApplications((prev) => {
        const existing = prev.find((a) => a.universitySlug === slug);
        const now = new Date().toISOString();
        if (existing) {
          return prev.map((a) =>
            a.universitySlug === slug
              ? { ...a, ...patch, updatedAt: now }
              : a
          );
        }
        const created: StudentApplicationRecord = {
          id: `app-${slug}`,
          universitySlug: slug,
          universityName,
          status: (patch?.status as ApplicationStatus) || "RESEARCHING",
          deadlineDate: patch?.deadlineDate ?? null,
          deadlineType: patch?.deadlineType || "Regular Decision",
          notes: patch?.notes || "",
          checklist:
            patch?.checklist || DEFAULT_CHECKLIST.map((item) => ({ ...item })),
          updatedAt: now,
        };
        return [...prev, created];
      });
    },
    []
  );

  const removeApplication = useCallback((slug: string) => {
    setApplications((prev) => prev.filter((a) => a.universitySlug !== slug));
  }, []);

  const exportLocalData = useCallback(() => {
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        account: user,
        savedUniversities: savedSlugs,
        comparisonShortlist: compareSlugs,
        matchProfile: profile,
        applications,
      },
      null,
      2
    );
  }, [user, savedSlugs, compareSlugs, profile, applications]);

  const purgeAllLocalData = useCallback(() => {
    setSavedSlugs([]);
    setCompareSlugsState([]);
    setProfileState(DEFAULT_MATCH_PROFILE);
    setHasCompletedMatch(false);
    setApplications([]);
    Object.values(STORAGE_KEYS).forEach((k) => {
      try {
        localStorage.removeItem(k);
      } catch {}
    });
  }, []);

  const value = useMemo<StudentStoreContextValue>(
    () => ({
      user,
      authLoading,
      supabaseConfigured,
      refreshAuth,
      signOut,
      savedSlugs,
      toggleSaved,
      isSaved,
      compareSlugs,
      toggleCompare,
      setCompareSlugs,
      isCompared,
      clearCompare,
      profile,
      setProfile,
      hasCompletedMatch,
      markMatchCompleted,
      applications,
      upsertApplication,
      removeApplication,
      exportLocalData,
      purgeAllLocalData,
    }),
    [
      user,
      authLoading,
      supabaseConfigured,
      refreshAuth,
      signOut,
      savedSlugs,
      toggleSaved,
      isSaved,
      compareSlugs,
      toggleCompare,
      setCompareSlugs,
      isCompared,
      clearCompare,
      profile,
      setProfile,
      hasCompletedMatch,
      markMatchCompleted,
      applications,
      upsertApplication,
      removeApplication,
      exportLocalData,
      purgeAllLocalData,
    ]
  );

  return (
    <StudentStoreContext.Provider value={value}>
      {children}
    </StudentStoreContext.Provider>
  );
}

export function useStudentStore() {
  const ctx = useContext(StudentStoreContext);
  if (!ctx) {
    throw new Error("useStudentStore must be used inside StudentStoreProvider");
  }
  return ctx;
}
