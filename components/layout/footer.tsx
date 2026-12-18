import Link from "next/link";
import { GraduationCap, ShieldCheck, ExternalLink } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-slate-800/80 bg-[#070B14] text-[#94A3B8]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#22D3EE] via-[#60A5FA] to-[#8B5CF6]">
                <GraduationCap className="h-4 w-4 text-[#080D18]" />
              </div>
              <span className="font-display text-base font-bold text-[#F8FAFC]">
                Texas <span className="text-[#22D3EE]">EduPath</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-[#94A3B8]">
              Discover Your Future in Texas. Authoritative, transparent, and
              student-first university discovery across Texas public
              universities, private colleges, community colleges, and technical
              institutions.
            </p>
            <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-300">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>Privacy-first: GPA & test scores are never public</span>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#F8FAFC]">
              Platform
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/universities" className="hover:text-[#22D3EE] transition-colors">
                  University Explorer
                </Link>
              </li>
              <li>
                <Link href="/find-my-match" className="hover:text-[#22D3EE] transition-colors">
                  AI Matchmaker
                </Link>
              </li>
              <li>
                <Link href="/compare" className="hover:text-[#22D3EE] transition-colors">
                  Side-by-Side Comparison
                </Link>
              </li>
              <li>
                <Link href="/advisor" className="hover:text-[#22D3EE] transition-colors">
                  Grounded AI Advisor
                </Link>
              </li>
              <li>
                <Link href="/scholarships" className="hover:text-[#22D3EE] transition-colors">
                  Verified Scholarships
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#F8FAFC]">
              Student Planning
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/admissions-guide" className="hover:text-[#22D3EE] transition-colors">
                  Texas Admissions Guide
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[#22D3EE] transition-colors">
                  Student Dashboard
                </Link>
              </li>
              <li>
                <Link href="/my-matches" className="hover:text-[#22D3EE] transition-colors">
                  My Match Recommendations
                </Link>
              </li>
              <li>
                <Link href="/sign-in" className="hover:text-[#22D3EE] transition-colors">
                  Sign In / Privacy Controls
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#F8FAFC]">
              Authoritative Data Sources
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a
                  href="https://collegescorecard.ed.gov/data/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-[#22D3EE] transition-colors"
                >
                  U.S. Dept. of Education College Scorecard
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </li>
              <li>
                <a
                  href="https://nces.ed.gov/ipeds/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-[#22D3EE] transition-colors"
                >
                  NCES IPEDS Data Center
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </li>
              <li>
                <a
                  href="https://www.highered.texas.gov/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-[#22D3EE] transition-colors"
                >
                  Texas Higher Education Coordinating Board
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </li>
              <li>
                <a
                  href="https://www.applytexas.org/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-[#22D3EE] transition-colors"
                >
                  ApplyTexas Official Portal
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-slate-800/80 pt-6 text-xs text-[#94A3B8] sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} Texas EduPath. Match scores measure
            preference alignment and are not admission probabilities. Verify
            deadlines, tuition, and aid on each institution&apos;s official website.
          </p>
          <p className="text-slate-500">DISCOVER → COMPARE → DECIDE</p>
        </div>
      </div>
    </footer>
  );
}
