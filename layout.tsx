import type { Metadata } from "next";
import { Fraunces, Inter, IBM_Plex_Sans_Arabic, JetBrains_Mono } from "next/font/google";
import SmoothScrollProvider from "@/components/providers/SmoothScrollProvider";
import MotionProvider from "@/components/providers/MotionProvider";
import JsonLd from "@/components/seo/JsonLd";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  axes: ["opsz", "SOFT", "WONK"],
});
const inter = Inter({ subsets: ["latin"], variable: "--font-body" });
const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body-ar",
});
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

// --- Core SEO metadata -------------------------------------------------
export const metadata: Metadata = {
  metadataBase: new URL("https://qymny.app"),
  title: {
    default: "Qymny (قيّمني) — AI Resume & Job-Fit Analyzer",
    template: "%s | Qymny",
  },
  description:
    "Upload your resume (Arabic or English), paste a job description, and get an instant 0–100 compatibility score with keyword and ATS optimization tips, powered by GPT-4o.",
  keywords: [
    "resume analyzer",
    "ATS resume checker",
    "CV job match score",
    "قيّمني",
    "تحليل السيرة الذاتية بالذكاء الاصطناعي",
    "job description match AI",
  ],
  alternates: {
    canonical: "/",
    languages: { "en-US": "/en", "ar-SA": "/ar" },
  },
  openGraph: {
    title: "Qymny — Know your resume's real score before you apply",
    description:
      "AI-powered bilingual resume analyzer: instant compatibility scoring, keyword gaps, and ATS-readability feedback.",
    url: "https://qymny.app",
    siteName: "Qymny",
    locale: "en_US",
    alternateLocale: "ar_SA",
    type: "website",
    images: [{ url: "/og-cover.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Qymny — AI Resume & Job-Fit Analyzer",
    description: "Instant 0–100 resume-to-job compatibility scoring, bilingual (EN/AR).",
    images: ["/og-cover.png"],
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      dir="ltr"
      className={`${fraunces.variable} ${inter.variable} ${plexArabic.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <JsonLd />
        {/* Machine-readable capability manifest for autonomous agents */}
        <link rel="ai-plugin" href="/ai-plugin.json" />
      </head>
      <body className="bg-ink text-foreground antialiased">
        <MotionProvider direction="ltr">
          <SmoothScrollProvider>{children}</SmoothScrollProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
