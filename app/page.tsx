import React from "react";
import { Metadata, Viewport } from "next";
import { createClient } from "@/lib/supabase/server";
import {
  LandingHeader,
  LandingHero,
  LandingProblem,
  LandingHowItWorks,
  LandingWorkflowExample,
  LandingBenefits,
  LandingPricing,
  LandingFAQ,
  LandingCta,
  LandingFooter,
} from "@/components/landing";

export const metadata: Metadata = {
  title: "ScopeGuard — Eliminate Unapproved Scope Creep for Software Agencies",
  description:
    "Transform informal client change requests into approved scope orders. Zero client login friction, live financial impact calculations, and immutable audit trails.",
  openGraph: {
    title: "ScopeGuard — Eliminate Unapproved Scope Creep for Software Agencies",
    description:
      "Transform informal client change requests into approved scope orders with frictionless 30-second mobile sign-off and immutable audit trails.",
    url: "https://scopeguard.app",
    siteName: "ScopeGuard",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ScopeGuard — Eliminate Unapproved Scope Creep",
    description:
      "Fast mobile client sign-off, live impact math, and immutable audit trails for software consultancies.",
  },
};

/** The page opens on the dark stage, so the browser chrome matches it. */
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#061513" },
    { media: "(prefers-color-scheme: dark)", color: "#040F0E" },
  ],
};

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="landing min-h-screen flex flex-col bg-canvas text-ink selection:bg-brand-soft selection:text-brand-ink">
      <a href="#main-content" className="skip-to-content">
        Skip to main content
      </a>
      <LandingHeader isAuthenticated={!!user} />

      <main id="main-content" className="grow">
        {/* One stage behind the hero and the problem, so the light carries across both. */}
        <div className="stage">
          <LandingHero />
          <LandingProblem />
        </div>
        <LandingHowItWorks />
        <LandingWorkflowExample />
        <LandingBenefits />
        <LandingPricing />
        <LandingFAQ />
        <LandingCta />
      </main>

      <LandingFooter />
    </div>
  );
}
