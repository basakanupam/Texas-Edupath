export interface AdmissionsGuideSection {
  id: string;
  badge: string;
  title: string;
  summary: string;
  keyPoints: string[];
  officialLinks: Array<{ label: string; url: string }>;
}

export interface TimelineMilestone {
  grade: string;
  window: string;
  title: string;
  actions: string[];
}

export const TEXAS_ADMISSIONS_GUIDE: AdmissionsGuideSection[] = [
  {
    id: "top-10-percent",
    badge: "Texas Education Code §51.803",
    title: "Texas Automatic Admission (Top 10% Rule)",
    summary:
      "Graduating seniors in the top 10% of their class at an accredited Texas high school generally qualify for automatic admission to Texas public four-year universities when applying by institutional deadlines.",
    keyPoints: [
      "Applies to Texas public universities (Texas A&M, UH, UTD, Texas Tech, Texas State, UNT, UTSA, UTA, UTEP, etc.) for students completing the Foundation High School Program with the Distinguished Level of Achievement.",
      "The University of Texas at Austin operates under a statutory cap (historically Top 5%–6%) announced each fall for upcoming admission cycles — verify the active threshold directly with UT Admissions.",
      "Automatic admission guarantees entry to the university, not necessarily to capacity-constrained majors such as Computer Science, Engineering, Business, or Nursing.",
    ],
    officialLinks: [
      {
        label: "THECB Automatic Admission Information",
        url: "https://www.highered.texas.gov/",
      },
      {
        label: "UT Austin Automatic Admission Updates",
        url: "https://admissions.utexas.edu/apply/freshman-admission/",
      },
    ],
  },
  {
    id: "application-portals",
    badge: "Application Systems",
    title: "ApplyTexas vs. Common App",
    summary:
      "Texas students can apply to public universities, community colleges, and many private universities using ApplyTexas, while most major four-year Texas universities also accept the Common Application.",
    keyPoints: [
      "ApplyTexas covers every Texas public university and public community college using one unified state profile.",
      "Common App is accepted by UT Austin, Texas A&M, Rice, Baylor, SMU, TCU, UH, UTD, Texas Tech, Trinity, and many others.",
      "Submitting through either platform carries equal admissions weight — never submit duplicate applications to the same campus.",
    ],
    officialLinks: [
      { label: "ApplyTexas Official Portal", url: "https://www.applytexas.org/" },
      { label: "Common App", url: "https://www.commonapp.org/" },
    ],
  },
  {
    id: "fafsa-tasfa",
    badge: "Financial Aid",
    title: "FAFSA, TASFA & Texas Priority Deadlines",
    summary:
      "Texas law requires public high school seniors to complete the FAFSA, TASFA, or an official opt-out form as a graduation requirement, unlocking federal Pell Grants and state TEXAS Grant / TEOG / TEG funding.",
    keyPoints: [
      "FAFSA (Free Application for Federal Student Aid) is for U.S. citizens and eligible non-citizens.",
      "TASFA (Texas Application for State Financial Aid) enables eligible Texas residents who cannot file the FAFSA to be considered for state grants and institutional aid.",
      "Target the Texas Priority Financial Aid Deadline (typically January 15 at public universities) to maximize TEXAS Grant and institutional scholarship consideration.",
    ],
    officialLinks: [
      { label: "Federal Student Aid (FAFSA)", url: "https://studentaid.gov/" },
      {
        label: "THECB TASFA & Texas Grants",
        url: "https://www.highered.texas.gov/student-financial-aid-programs/",
      },
    ],
  },
  {
    id: "community-transfer",
    badge: "Smart Value Pathway",
    title: "2+2 Community College Transfer & Texas Core Curriculum",
    summary:
      "Texas's 42-semester-credit-hour Core Curriculum guarantees seamless general-education credit transfer from any Texas public community college to any Texas public university.",
    keyPoints: [
      "Completing the 42-credit Core Curriculum at Austin Community College, Dallas College, Houston Community College, Lone Star, Alamo Colleges, or Tarrant County College can cut four-year costs substantially.",
      "Use Texas Common Course Numbering System (TCCNS) equivalents and university Transfer Guides so major prerequisites (Calculus, Physics, Accounting) transfer directly into your degree plan.",
      "Check structured co-enrollment pathways such as Texas A&M Engineering Academies, UT CAP, and UT Dallas Comet Connection.",
    ],
    officialLinks: [
      {
        label: "Texas Common Course Numbering System (TCCNS)",
        url: "https://www.tccns.org/",
      },
      {
        label: "THECB Transfer Resources",
        url: "https://www.highered.texas.gov/",
      },
    ],
  },
  {
    id: "tsia-testing",
    badge: "College Readiness",
    title: "TSI Assessment (TSIA2), SAT & ACT Policies",
    summary:
      "Texas public institutions require proof of college readiness in Reading/Writing and Mathematics via TSIA2 or qualifying SAT, ACT, or dual-credit exemptions.",
    keyPoints: [
      "Many Texas universities offer test-optional admissions, while some selective campuses or honors/merit programs require or recommend SAT/ACT scores — always confirm each school's current policy.",
      "Meeting SAT/ACT benchmarks can waive the TSIA2 placement exam at Texas public colleges and universities.",
      "Dual-credit and AP/IB exams can earn transferable college credit across Texas public universities under state credit-by-exam standards.",
    ],
    officialLinks: [
      {
        label: "THECB TSI Assessment Overview",
        url: "https://www.highered.texas.gov/our-work/supporting-our-institutions/success-standards-policies/texas-success-initiative/",
      },
      {
        label: "College Board SAT",
        url: "https://satsuite.collegeboard.org/sat",
      },
    ],
  },
];

export const TEXAS_ADMISSIONS_TIMELINE: TimelineMilestone[] = [
  {
    grade: "9th–10th Grade",
    window: "Foundation Years",
    title: "Build Rigor & Explore Careers",
    actions: [
      "Confirm you are on the Texas Foundation High School Program with Distinguished Level of Achievement (required for Top 10% automatic admission).",
      "Explore dual-credit, AP, IB, or CTE pathways aligned with your career interests.",
      "Use Texas EduPath Explorer to compare public 4-year, private, community, and technical pathways.",
    ],
  },
  {
    grade: "11th Grade",
    window: "Fall – Spring Junior Year",
    title: "Research, Test & Estimate Real Net Costs",
    actions: [
      "Take PSAT/NMSQT (Oct) and initial SAT or ACT (Spring) if needed for target campuses or merit scholarships.",
      "Run the Texas EduPath AI Matchmaker and save 6–10 balanced campuses (Best Matches, Best Value, Academic Aspirations).",
      "Use official institutional Net Price Calculators with your family to estimate true out-of-pocket costs.",
    ],
  },
  {
    grade: "12th Grade",
    window: "July – November Senior Year",
    title: "Apply Early for Priority & Merit Deadlines",
    actions: [
      "ApplyTexas and Common App open August 1 for fall admission.",
      "Watch early/priority deadlines: Texas A&M Engineering Early Action (Oct 15), UT Austin Early Action (Oct 15) / Regular (Dec 1), UTD AES Priority (Dec 1) — verify current-year dates.",
      "Request high school transcripts, counselor forms, and teacher recommendations at least 3 weeks early.",
    ],
  },
  {
    grade: "12th Grade",
    window: "October – January Senior Year",
    title: "Submit FAFSA / TASFA & Texas Scholarships",
    actions: [
      "File FAFSA (studentaid.gov) or TASFA as soon as it opens — target the Texas Priority Deadline (January 15).",
      "Apply for major Texas scholarships (Terry Foundation, Houston Livestock Show & Rodeo, local community foundations).",
      "Monitor each university's student portal weekly for missing documents.",
    ],
  },
  {
    grade: "12th Grade",
    window: "February – May Senior Year",
    title: "Compare Financial Aid Offers & Decide",
    actions: [
      "Compare official financial aid award letters side-by-side (grants vs. loans) in Texas EduPath Compare.",
      "Confirm housing deposits, orientation dates, and meningitis vaccination requirement (Texas law for students under 22).",
      "Commit to your chosen Texas university by National Decision Day (May 1) or community college registration deadlines.",
    ],
  },
];
