import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { StudentStoreProvider } from "@/components/providers/student-store";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Texas EduPath — Discover Your Future in Texas",
    template: "%s | Texas EduPath",
  },
  description:
    "AI-powered platform helping high school students discover, compare, and select Texas universities using authoritative College Scorecard, IPEDS, and THECB data.",
  keywords: [
    "Texas universities",
    "Texas college finder",
    "Texas scholarships",
    "College Scorecard Texas",
    "ApplyTexas",
    "Texas Top 10% rule",
    "Texas community colleges",
  ],
  openGraph: {
    title: "Texas EduPath — Discover Your Future in Texas",
    description:
      "Discover, compare, and decide among Texas public universities, private colleges, community colleges, and technical institutions with explainable matching.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#080D18",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jakarta.variable} dark`}
    >
      <body className="min-h-screen bg-[#080D18] text-[#F8FAFC] antialiased flex flex-col">
        <StudentStoreProvider>
          <Navbar />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <Footer />
        </StudentStoreProvider>
      </body>
    </html>
  );
}
