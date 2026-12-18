# Texas EduPath

> **Discover Your Future in Texas.**  
> *DISCOVER → COMPARE → DECIDE.*

Texas EduPath is an AI-powered, data-driven higher education discovery platform built to help high school students and families explore, compare, and select Texas public universities, private nonprofit universities, community colleges, and technical institutions using authoritative federal and state datasets.

---

## Key Features

1. **Homepage (`/`)**: Dark-theme editorial hero with live autocomplete search across all verified Texas campuses, popular major chips, animated university previews, budget band explorers, verified scholarships preview, and Texas admissions resources.
2. **Texas University Explorer (`/universities`)**: Search, sort, paginate, and filter **280+ verified Texas institutions** across institution type, IPEDS majors, graduation rates, student-faculty ratio, tuition, average net price, acceptance rate, Texas region, ZIP code distance, campus size, setting, and housing — with a **List / Interactive Texas Map** toggle.
3. **University Detail Profiles (`/universities/[slug]`)**: Full institutional dashboard with official links, IPEDS UNITID provenance, personalized deterministic fit breakdown, Recharts income-bracket net price & program distribution visualizations, interactive **Cost-of-Attendance & Financial Aid Scenario Calculator**, and applicable Texas scholarships.
4. **AI Matchmaker (`/find-my-match` & `/my-matches`)**: 5-step student questionnaire feeding a **deterministic weighted scoring engine** (Program Fit 25%, Affordability 25%, Academic Alignment 20%, Graduation/Career Outcomes 15%, Location 10%, Campus Environment 5%) with customizable normalized sliders, explainable reasons, tradeoffs, explicit missing-data handling, and categorized outputs (*Best Matches*, *Best Value*, *Academic Aspirations*, *Additional Options*). Match scores never claim admission probability.
5. **Side-by-Side Comparison (`/compare`)**: Compare up to 4 campuses across costs, selectivity, graduation, earnings, enrollment, and fit with Recharts visualizations, highlighted best metrics, and **privacy-safe shareable URLs** (`/compare?schools=...`).
6. **Grounded AI College Advisor (`/advisor`)**: Retrieval-augmented assistant supporting **OpenAI**, **Azure OpenAI**, and a zero-key **Verified IPEDS Retrieval Mode** fallback. Every response cites official College Scorecard / IPEDS and THECB links with reporting years and uncertainty notices.
7. **Verified Texas Scholarships (`/scholarships`)**: Searchable directory of real Texas state grants (TEXAS Grant, TEOG, TEG), Federal Pell Grant, institutional promises (UT Austin Texas Advance Commitment, Aggie Assurance, Rice Investment, UH Cougar Promise), and Texas foundations — zero fabricated scholarships.
8. **Texas Admissions Guide (`/admissions-guide`)**: Authoritative playbook covering the Texas Top 10% Rule, ApplyTexas vs. Common App, FAFSA/TASFA January 15 priority deadline, TSIA2, and 2+2 community college transfer pathways.
9. **Student Dashboard (`/dashboard`) & Privacy Controls (`/sign-in`)**: Secure authentication (Supabase Auth or signed HTTP-only session fallback), saved shortlist, editable profile, application status & checklist tracker, Texas planning milestones, one-click JSON data export, and full data deletion.

---

## Tech Stack

- **Framework:** Next.js 15 (App Router), React 19, TypeScript 5
- **Styling & UI:** Tailwind CSS v4, Radix UI / shadcn-style primitives, Lucide icons, Framer Motion, Recharts
- **Database & Auth:** PostgreSQL, Prisma ORM (`prisma/schema.prisma`), Supabase Auth & Row Level Security (`prisma/rls-policies.sql`)
- **AI Integration:** Server-side `openai` SDK supporting OpenAI & Azure OpenAI + deterministic retrieval fallback
- **Validation & Testing:** Zod, Vitest

---

## Authoritative Data Sources

- **U.S. Department of Education College Scorecard:** https://collegescorecard.ed.gov/data/
- **NCES IPEDS:** https://nces.ed.gov/ipeds/
- **Texas Higher Education Coordinating Board (THECB):** https://www.highered.texas.gov/
- Official Texas university admissions and financial aid websites.

All institutions are normalized and deduplicated by **IPEDS `UNITID`**. Unreported values are explicitly rendered as `"Not available"`.

---

## Local Setup

### 1. Prerequisites
- Node.js 20+ (22 LTS recommended)
- Optional: PostgreSQL 15+ or Supabase project for database persistence

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env.local` and configure any optional services:
```bash
cp .env.example .env.local
```

- **Zero-config local mode:** Works out of the box using the verified ingested dataset (`data/texas-universities.verified.json`), signed HTTP-only session cookies, and Verified IPEDS Retrieval Mode in `/advisor`.
- **PostgreSQL + Prisma:** Set `DATABASE_URL` and `DIRECT_URL`.
- **Supabase Auth + RLS:** Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`, then apply `prisma/rls-policies.sql` in your Supabase SQL editor.
- **OpenAI / Azure OpenAI:** Set `AI_PROVIDER="openai"` + `OPENAI_API_KEY`, or `AI_PROVIDER="azure"` + Azure OpenAI env vars. Keys stay strictly server-side.

### 4. Ingest Fresh Authoritative Texas Data
Pull the latest live Texas institution records from the U.S. Department of Education College Scorecard API:
```bash
npm run data:ingest
```
*(Optional: set `COLLEGE_SCORECARD_API_KEY` from https://api.data.gov/signup/ to avoid `DEMO_KEY` rate limits.)*

### 5. Push Database Schema & Seed PostgreSQL (Optional)
```bash
npm run db:generate
npm run db:push
npm run db:seed
```

### 6. Run Development Server
```bash
npm run dev
```
Open http://localhost:3000.

---

## Verification & Testing

```bash
npm run typecheck   # TypeScript strict check
npm run test        # Vitest suite (scoring, filters, dataset validation, cost calculator, security)
npm run build       # Production Next.js build
```

---

## Deployment (Vercel / Node)

1. Push the repository to GitHub/GitLab.
2. Import into Vercel (or any Node 22 hosting platform).
3. Configure environment variables from `.env.example` (never expose `OPENAI_API_KEY`, `AZURE_OPENAI_API_KEY`, `SESSION_SECRET`, or `SUPABASE_SERVICE_ROLE_KEY` with `NEXT_PUBLIC_`).
4. Run `prisma db push` and `npm run db:seed` against your production PostgreSQL/Supabase instance, and apply `prisma/rls-policies.sql`.
5. Schedule periodic refreshes of `npm run data:ingest` + `npm run db:seed` whenever the U.S. Department of Education releases new College Scorecard / IPEDS cohorts.
