"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search, Sparkles, MapPin, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatInstitutionTypeShort } from "@/lib/utils";
import type { InstitutionType } from "@/lib/types";

interface AutocompleteItem {
  slug: string;
  name: string;
  city: string;
  region: string;
  institutionType: InstitutionType;
  tuitionInState: number | null;
  acceptanceRate: number | null;
}

const POPULAR_MAJORS = [
  "Computer Science",
  "Engineering",
  "Business",
  "Health & Nursing",
  "Biology & Pre-Med",
  "Psychology",
  "Education",
  "Skilled Trades & Technical",
];

export function HeroSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<AutocompleteItem[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/universities?mode=autocomplete&q=${encodeURIComponent(trimmed)}`
        );
        if (res.ok) {
          const data = (await res.json()) as { results: AutocompleteItem[] };
          setSuggestions(data.results || []);
          setOpen(true);
        }
      } catch {
        setSuggestions([]);
      } finally {
        setLoading(false);
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setOpen(false);
    const trimmed = query.trim();
    if (trimmed) {
      router.push(`/universities?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/universities");
    }
  };

  return (
    <div ref={containerRef} className="w-full max-w-3xl space-y-4">
      <form
        onSubmit={handleSubmit}
        role="search"
        aria-label="Search Texas universities, cities, or majors"
        className="relative"
      >
        <div className="glass-panel flex flex-col sm:flex-row items-stretch sm:items-center gap-2 rounded-2xl p-2 shadow-2xl shadow-black/40 focus-within:border-[#22D3EE]/60 transition-colors">
          <div className="flex flex-1 items-center gap-3 px-3">
            <Search className="h-5 w-5 text-[#22D3EE] shrink-0" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => suggestions.length > 0 && setOpen(true)}
              placeholder="Search UT Austin, Rice, Dallas, Computer Science, Nursing..."
              aria-label="Search Texas universities, cities, or majors"
              className="w-full bg-transparent py-2.5 text-sm sm:text-base text-[#F8FAFC] placeholder:text-[#94A3B8] focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-2">
            <Button type="submit" variant="secondary" size="md" className="flex-1 sm:flex-none">
              Search
            </Button>
            <Button asChild variant="primary" size="md" className="flex-1 sm:flex-none">
              <Link href="/find-my-match">
                <Sparkles className="h-4 w-4" />
                Find My Match
              </Link>
            </Button>
          </div>
        </div>

        {/* Autocomplete Dropdown */}
        {open && (suggestions.length > 0 || loading) && (
          <div
            role="listbox"
            className="absolute left-0 right-0 top-full z-40 mt-2 overflow-hidden rounded-2xl border border-slate-700/80 bg-[#0D1426]/98 shadow-2xl shadow-black/70 backdrop-blur-xl"
          >
            {loading && suggestions.length === 0 ? (
              <div className="px-4 py-3 text-sm text-[#94A3B8]">
                Searching verified Texas institutions...
              </div>
            ) : (
              <ul className="divide-y divide-slate-800/80">
                {suggestions.map((item) => (
                  <li key={item.slug}>
                    <Link
                      href={`/universities/${item.slug}`}
                      onClick={() => setOpen(false)}
                      className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-[#172033] transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#F8FAFC] truncate">
                          {item.name}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#94A3B8]">
                          <MapPin className="h-3 w-3 text-[#22D3EE]" />
                          {item.city}, TX ·{" "}
                          {formatInstitutionTypeShort(item.institutionType)}
                        </p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0 text-right">
                        <div>
                          <p className="text-xs font-medium text-[#22D3EE]">
                            {formatCurrency(item.tuitionInState)}
                          </p>
                          <p className="text-[10px] text-[#94A3B8]">
                            In-State Tuition
                          </p>
                        </div>
                        <ArrowRight className="h-4 w-4 text-[#94A3B8]" />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </form>

      {/* Popular Major Chips */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-[#94A3B8] mr-1">
          Popular Majors:
        </span>
        {POPULAR_MAJORS.map((major) => (
          <Link
            key={major}
            href={`/universities?majors=${encodeURIComponent(major)}`}
            className="rounded-full border border-slate-700/70 bg-[#111827]/90 px-3 py-1 text-xs font-medium text-slate-300 hover:border-[#22D3EE]/50 hover:text-[#22D3EE] transition-colors"
          >
            {major}
          </Link>
        ))}
      </div>
    </div>
  );
}
