"use client";

import React from "react";
import { Check, Info } from "lucide-react";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Reveal } from "@/components/marketing/Reveal";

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
      variant: "accent" as const,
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
    <section id="pricing" className="scroll-mt-20 bg-canvas py-16 sm:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-3xl mx-auto text-center space-y-4 mb-10 sm:mb-14">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-warning-soft text-warning-ink border border-warning/25">
            <Info aria-hidden="true" className="w-3.5 h-3.5 text-warning-ink" />
            <span>Launch Hypotheses · Payments Not Yet Connected</span>
          </div>

          <h2 className="headline text-3xl text-ink sm:text-[2.5rem]">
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
        <div className="grid grid-cols-1 gap-2 pt-3 md:grid-cols-2 lg:grid-cols-4">
          {tiers.map((tier, index) => (
            <Reveal
              key={tier.name}
              delay={index * 90}
              className={`relative flex flex-col justify-between p-6 ${tier.popular ? "panel-deep" : "panel"}`}
            >
              {tier.popular && (
                <div className="absolute -top-3 left-6 rounded-full bg-brand px-3 py-0.5 text-xs font-medium text-on-brand">
                  Most Popular
                </div>
              )}

              <div className="space-y-5">
                <div>
                  <h3 className={`text-lg font-semibold ${tier.popular ? "text-on-deep" : "text-ink"}`}>{tier.name}</h3>
                  <p className={`mt-1 min-h-[40px] text-xs ${tier.popular ? "text-on-deep-2" : "text-ink-3"}`}>{tier.description}</p>
                </div>

                <div>
                  <div className="flex items-baseline gap-1">
                    <span className={`text-3xl font-medium tracking-tight tabular-nums sm:text-4xl ${tier.popular ? "text-on-deep" : "text-ink"}`}>
                      {tier.price}
                    </span>
                    {tier.price !== "Custom" && (
                      <span className={`text-xs ${tier.popular ? "text-on-deep-2" : "text-ink-3"}`}>/{tier.period.split(" ")[1] || "mo"}</span>
                    )}
                  </div>
                  <span className={`mt-0.5 block text-xs capitalize ${tier.popular ? "text-on-deep-2" : "text-ink-3"}`}>{tier.period}</span>
                </div>

                {/* Features List */}
                <ul className={`space-y-2.5 text-xs ${tier.popular ? "text-on-deep-2" : "text-ink-2"}`}>
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5">
                      <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-mint" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Button */}
              <div className="pt-6">
                <ButtonLink href={tier.ctaHref} variant={tier.variant} size="md" className="w-full">
                  {tier.ctaText}
                </ButtonLink>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
