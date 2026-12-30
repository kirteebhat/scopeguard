"use client";

import React from "react";
import { Check, Info } from "lucide-react";
import { ButtonLink } from "@/components/ui/ButtonLink";

export function LandingPricing() {
  const tiers = [
    {
      name: "Free",
      price: "₹0",
      period: "forever",
      description: "For solo developers and freelance technical consultants.",
      features: [
        "Up to 2 active projects",
        "Unlimited change request drafts",
        "14-day client approval links",
        "Live budget & deadline impact math",
        "Basic project activity history",
      ],
      ctaText: "Start Free",
      ctaHref: "/signup",
      popular: false,
      variant: "outline" as const,
    },
    {
      name: "Pro",
      price: "₹799",
      period: "per month",
      description: "For boutique studios and growing engineering teams.",
      features: [
        "Up to 10 active projects",
        "Multi-currency financial rollups",
        "Up to 5 team members",
        "Role-based access (Owner, Manager, Member)",
        "Immutable version snapshots",
        "Workspace audit activity trail",
      ],
      ctaText: "Start Pro Trial",
      ctaHref: "/signup",
      popular: true,
      variant: "primary" as const,
    },
    {
      name: "Agency",
      price: "₹1,999",
      period: "per month",
      description: "For scaling agencies managing high-volume client retainers.",
      features: [
        "Unlimited active projects",
        "Unlimited team members",
        "Granular deliverable hierarchies",
        "Cross-project financial rollups",
        "Revision & version diffing",
        "Priority product support",
      ],
      ctaText: "Choose Agency",
      ctaHref: "/signup",
      popular: false,
      variant: "outline" as const,
    },
    {
      name: "Custom",
      price: "Custom",
      period: "tailored billing",
      description: "For multi-entity consultancies with bespoke compliance requirements.",
      features: [
        "Custom active project volume",
        "Dedicated onboarding review",
        "Enterprise SLA & security verification",
        "Custom contract baseline templates",
        "Multi-workspace administration",
      ],
      ctaText: "Contact Us",
      ctaHref: "mailto:hello@scopeguard.app",
      popular: false,
      variant: "outline" as const,
    },
  ];

  return (
    <section id="pricing" className="scroll-mt-24 border-b border-line bg-canvas py-20 sm:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-3xl mx-auto text-center space-y-4 mb-10 sm:mb-14">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-warning-soft text-warning-ink border border-warning/25">
            <Info aria-hidden="true" className="w-3.5 h-3.5 text-warning-ink" />
            <span>Launch Hypotheses · Payments Not Yet Connected</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-extrabold text-ink tracking-tight">
            Transparent, Predictable Pricing
          </h2>

          <p className="text-base sm:text-lg text-ink-2">
            Pricing plans designed to scale with your active client project volume.
          </p>

          {/* Explicit Notice (Per Section 10 & Rule 2.4) */}
          <div className="p-3 rounded-xl bg-surface border border-line text-xs text-ink-2 max-w-xl mx-auto shadow-2xs">
            <span className="font-semibold text-ink">Note: </span>
            These pricing tiers represent our planned commercial structure. Payments are not yet connected, and all features are currently free during the launch preview period. No credit card is required.
          </div>
        </div>

        {/* Pricing Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {tiers.map((tier) => (
            <div
              key={tier.name}
              className={`relative p-6 sm:p-7 rounded-2xl bg-surface border transition-[border-color,box-shadow] duration-200 flex flex-col justify-between ${
                tier.popular
                  ? "border-brand shadow-md ring-1 ring-brand"
                  : "border-line shadow-xs hover:border-line-strong/70"
              }`}
            >
              {tier.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-brand text-on-brand text-xs font-bold shadow-xs">
                  Most Popular
                </div>
              )}

              <div className="space-y-5">
                <div>
                  <h3 className="text-lg font-bold text-ink">{tier.name}</h3>
                  <p className="text-xs text-ink-2 mt-1 min-h-[32px]">{tier.description}</p>
                </div>

                <div className="pt-2 pb-3 border-b border-divider">
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl sm:text-4xl font-extrabold text-ink font-mono tracking-tight">
                      {tier.price}
                    </span>
                    {tier.price !== "Custom" && (
                      <span className="text-xs text-ink-2 font-medium">/{tier.period.split(" ")[1] || "mo"}</span>
                    )}
                  </div>
                  <span className="text-xs text-ink-2 font-medium block mt-0.5 capitalize">{tier.period}</span>
                </div>

                {/* Features List */}
                <ul className="space-y-2.5 text-xs text-ink-2">
                  {tier.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <Check aria-hidden="true" className="w-4 h-4 text-success shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Button */}
              <div className="pt-6 mt-6 border-t border-divider">
                <ButtonLink
                  href={tier.ctaHref}
                  variant={tier.variant}
                  size="md"
                  className="w-full justify-center text-xs font-semibold"
                >
                  {tier.ctaText}
                </ButtonLink>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
