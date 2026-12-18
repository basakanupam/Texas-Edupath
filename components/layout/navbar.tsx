"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Compass,
  Scale,
  Sparkles,
  Award,
  BookOpen,
  Bot,
  LayoutDashboard,
  LogIn,
  Menu,
  X,
  ArrowRight,
  GraduationCap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useStudentStore } from "@/components/providers/student-store";

const NAV_LINKS = [
  { href: "/universities", label: "Explore", icon: Compass },
  { href: "/compare", label: "Compare", icon: Scale, showCompareBadge: true },
  { href: "/find-my-match", label: "Find My Match", icon: Sparkles },
  { href: "/scholarships", label: "Scholarships", icon: Award },
  { href: "/admissions-guide", label: "Admissions Guide", icon: BookOpen },
  { href: "/advisor", label: "AI Advisor", icon: Bot },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, compareSlugs, savedSlugs } = useStudentStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-xl focus:bg-[#22D3EE] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#080D18]"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-[#080D18]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="group flex items-center gap-2.5 focus-visible:outline-none"
            aria-label="Texas EduPath Home"
          >
            <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#22D3EE] via-[#60A5FA] to-[#8B5CF6] shadow-md shadow-[#22D3EE]/20 transition-transform group-hover:scale-105">
              <GraduationCap className="h-5 w-5 text-[#080D18]" />
            </div>
            <div className="flex flex-col">
              <span className="font-display text-base font-bold tracking-tight text-[#F8FAFC] leading-none">
                Texas <span className="text-[#22D3EE]">EduPath</span>
              </span>
              <span className="text-[10px] font-medium tracking-wider uppercase text-[#94A3B8] mt-0.5 hidden sm:block">
                Discover Your Future
              </span>
            </div>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-1"
          >
            {NAV_LINKS.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== "/" && pathname.startsWith(item.href));
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-[#172033] text-[#F8FAFC] border border-[#22D3EE]/30"
                      : "text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#172033]/60"
                  )}
                >
                  <Icon
                    className={cn(
                      "h-4 w-4",
                      active ? "text-[#22D3EE]" : "text-[#94A3B8]"
                    )}
                  />
                  <span>{item.label}</span>
                  {item.showCompareBadge && compareSlugs.length > 0 && (
                    <span className="ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#22D3EE]/20 px-1.5 text-[11px] font-semibold text-[#22D3EE]">
                      {compareSlugs.length}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="hidden lg:flex items-center gap-2.5">
            {user ? (
              <Button asChild variant="secondary" size="sm">
                <Link href="/dashboard">
                  <LayoutDashboard className="h-4 w-4 text-[#22D3EE]" />
                  <span>{user.displayName}</span>
                  {savedSlugs.length > 0 && (
                    <span className="rounded-full bg-[#8B5CF6]/25 px-1.5 text-[11px] text-[#C4B5FD]">
                      {savedSlugs.length}
                    </span>
                  )}
                </Link>
              </Button>
            ) : (
              <>
                <Button asChild variant="ghost" size="sm">
                  <Link href="/dashboard">
                    <LayoutDashboard className="h-4 w-4" />
                    <span>Dashboard</span>
                  </Link>
                </Button>
                <Button asChild variant="primary" size="sm">
                  <Link href="/sign-in">
                    <LogIn className="h-4 w-4" />
                    <span>Sign In</span>
                  </Link>
                </Button>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700/70 bg-[#172033] text-[#F8FAFC] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="border-t border-slate-800 bg-[#0B1221]/98 px-4 py-4 lg:hidden">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1.5">
              {NAV_LINKS.map((item) => {
                const Icon = item.icon;
                const active = pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium",
                      active
                        ? "bg-[#172033] text-[#22D3EE] border border-[#22D3EE]/30"
                        : "text-[#F8FAFC] hover:bg-[#172033]/70"
                    )}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </span>
                    {item.showCompareBadge && compareSlugs.length > 0 && (
                      <span className="rounded-full bg-[#22D3EE]/20 px-2 py-0.5 text-xs text-[#22D3EE]">
                        {compareSlugs.length}
                      </span>
                    )}
                  </Link>
                );
              })}
              <div className="mt-3 grid grid-cols-2 gap-2 pt-3 border-t border-slate-800">
                <Button asChild variant="secondary" size="md">
                  <Link href="/dashboard" onClick={() => setMobileOpen(false)}>
                    <LayoutDashboard className="h-4 w-4" />
                    Dashboard
                  </Link>
                </Button>
                <Button asChild variant="primary" size="md">
                  <Link href="/sign-in" onClick={() => setMobileOpen(false)}>
                    <LogIn className="h-4 w-4" />
                    {user ? user.displayName : "Sign In"}
                  </Link>
                </Button>
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Floating Comparison Bar when schools are selected and not on /compare */}
      {compareSlugs.length > 0 && pathname !== "/compare" && (
        <div className="fixed bottom-4 left-1/2 z-40 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 rounded-2xl border border-[#22D3EE]/35 bg-[#111827]/95 px-4 py-3 shadow-2xl shadow-black/60 backdrop-blur-xl">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#22D3EE]/15 text-[#22D3EE]">
                <Scale className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#F8FAFC] truncate">
                  {compareSlugs.length} of 4 Texas institutions selected
                </p>
                <p className="text-xs text-[#94A3B8]">
                  Compare tuition, net price, graduation, & fit side-by-side
                </p>
              </div>
            </div>
            <Button asChild variant="primary" size="sm">
              <Link href="/compare">
                Compare
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
