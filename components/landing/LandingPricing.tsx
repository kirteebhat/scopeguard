import React from "react";
import { Check, Info } from "lucide-react";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Reveal } from "@/components/marketing/Reveal";
import { cn } from "@/lib/utils";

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
    <section id="pricing" aria-labelledby="pricing-heading" className="paper scroll-mt-16 py-20 sm:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="lg:col-span-6">
            <h2 id="pricing-heading" className="headline text-3xl text-ink sm:text-5xl">
              Transparent, Predictable Pricing
            </h2>
            <p className="mt-4 text-base leading-relaxed text-ink-2 sm:text-lg">
              Pricing plans designed to scale with your active client project volume.
            </p>
          </div>

          {/* Explicit Notice (Per Section 10 & Rule 2.4) */}
          <div className="border-l-2 border-accent pl-4 text-sm text-ink-2 lg:col-span-6">
            <p className="flex items-center gap-2 font-semibold text-warning-ink">
              <Info aria-hidden="true" className="h-4 w-4 shrink-0" />
              Launch Hypotheses · Payments Not Yet Connected
            </p>
            <p className="mt-1.5">
              These pricing tiers represent our planned commercial structure. Payments are not yet connected, and all
              features are currently free during the launch preview period. No credit card is required.
            </p>
          </div>
        </div>

        {/* One sheet ruled into four columns, so the tiers can be compared line for line. */}
        <ul className="mt-10 grid overflow-hidden rounded-2xl border border-line bg-surface md:grid-cols-2 lg:grid-cols-4">
          {tiers.map((tier, index) => (
            <Reveal
              as="li"
              key={tier.name}
              delay={index * 70}
              className={cn(
                "flex flex-col justify-between gap-6 border-line p-6 max-md:border-t max-md:first:border-t-0 md:max-lg:[&:nth-child(even)]:border-l md:max-lg:[&:nth-child(n+3)]:border-t lg:border-l lg:first:border-l-0",
                tier.popular ? "on-stage stage ring-2 ring-inset ring-brand/60" : "transition-colors duration-300 hover:bg-surface-2/50"
              )}
            >
              <div className="space-y-5">
                <div>
                  <div className="flex min-h-7 flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-xl font-semibold text-ink">{tier.name}</h3>
                    {tier.popular && (
                      <span className="rounded-md bg-brand px-2 py-0.5 text-xs font-semibold text-on-brand">Most Popular</span>
                    )}
                  </div>
                  <p className="mt-2 min-h-[40px] text-sm text-ink-3">{tier.description}</p>
                </div>

                <div>
                  <p className="flex items-baseline gap-1">
                    <span className="font-display text-4xl font-semibold tracking-tight tabular-nums text-ink">{tier.price}</span>
                    {tier.price !== "Custom" && <span className="text-xs text-ink-3">/{tier.period.split(" ")[1] || "mo"}</span>}
                  </p>
                  <p className="mt-0.5 text-xs capitalize text-ink-3">{tier.period}</p>
                </div>

                <ul className="space-y-2.5 border-t border-line pt-5 text-sm text-ink-2">
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5">
                      <Check aria-hidden="true" className="mt-1 h-3.5 w-3.5 shrink-0 text-brand" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <ButtonLink href={tier.ctaHref} variant={tier.variant} size="lg" className="w-full">
                {tier.ctaText}
              </ButtonLink>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
