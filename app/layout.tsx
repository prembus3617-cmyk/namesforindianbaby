import type { Metadata } from "next";
import { Mukta, Rozha_One } from "next/font/google";
import "./globals.css";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { OG_BASE, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import { GoogleAnalytics } from "@next/third-parties/google";
import { Analytics } from "@vercel/analytics/next";

const GA_ID = process.env.NEXT_PUBLIC_GA_ID?.trim();

// Rozha One: an Indian-designed high-contrast display face (Latin + Devanagari), used for names and headings.
const rozha = Rozha_One({
  variable: "--font-rozha",
  weight: "400",
  subsets: ["latin", "devanagari"],
});

// Mukta: a calm humanist sans (Latin + Devanagari) for body text and controls.
const mukta = Mukta({
  variable: "--font-mukta",
  weight: ["400", "500", "700"],
  subsets: ["latin", "devanagari"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} – Indian Baby Names with Meanings, Rashi & Nakshatra`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "Indian baby names",
    "baby boy names",
    "baby girl names",
    "Hindu baby names",
    "Sanskrit names",
    "names by rashi",
    "names by nakshatra",
  ],
  // No canonical/og:url here: child pages inherit them, and they must point at each page's own URL.
  openGraph: {
    type: "website",
    ...OG_BASE,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary", // switch to summary_large_image once share images exist
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
  },
  // Google Search Console "HTML tag" verification: set NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION to the content="..." value
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION && {
    verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION.trim() },
  }),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-IN"
      className={`${rozha.variable} ${mukta.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-marigold-400 focus:px-4 focus:py-2 focus:text-night-950"
        >
          Skip to content
        </a>
        <SiteHeader />
        <div id="content" className="flex flex-1 flex-col">
          {children}
        </div>
        <SiteFooter />
        {/* Vercel Web Analytics: page views are recorded once Analytics is enabled for the project in Vercel */}
        <Analytics />
      </body>
      {/* Google Analytics 4 loads only when NEXT_PUBLIC_GA_ID (e.g. G-XXXXXXXXXX) is set */}
      {GA_ID && <GoogleAnalytics gaId={GA_ID} />}
    </html>
  );
}
