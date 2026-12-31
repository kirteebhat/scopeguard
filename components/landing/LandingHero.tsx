"use client";

import React, { useRef } from "react";
import { Check } from "lucide-react";
import { CtaLink, QuietLink } from "@/components/marketing/CtaLink";
import { usePointerVars } from "@/lib/use-pointer-vars";
import { HeroStage } from "./HeroStage";

const TRUST = [
  "Clients approve on mobile without an account",
  "Immutable version snapshots",
  "No credit card required to start",
];

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;

export function LandingHero() {
  const ref = useRef<HTMLElement>(null);
  usePointerVars(ref);

  return (
    <section ref={ref} aria-labelledby="hero-heading" className="on-stage pb-20 pt-24 [--dur-reveal:560ms] sm:pb-24 sm:pt-28 lg:pb-28 lg:pt-32">
      {/* One slow pass of light; afterwards it follows the pointer a little. */}
      <div aria-hidden="true" className="sweep pointer-events-none absolute -inset-[10%] -z-10">
        <div
          className="depth h-full w-full bg-[radial-gradient(34rem_28rem_at_34%_30%,rgb(var(--signed)/0.14),transparent_70%)]"
          style={{ "--depth": "40px" } as React.CSSProperties}
        />
      </div>

      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
        <div className="lg:col-span-6">
          <h1
            id="hero-heading"
            className="headline text-[clamp(2.4rem,1.3rem+4.4vw,3.5rem)] lg:text-[clamp(2.75rem,0.6rem+3.6vw,4.25rem)]"
          >
            <span className="line-mask">
              <span className="line-rise" style={delay(40)}>
                Stop Eating the Cost of
              </span>
            </span>{" "}
            <span className="line-mask">
              <span className="line-rise" style={delay(100)}>
                Unapproved Client Scope Creep
              </span>
            </span>
          </h1>

          <p className="rise mt-6 max-w-[34rem] text-base leading-relaxed text-ink-2 sm:text-lg" style={delay(200)}>
            When clients request “just one quick addition” over Slack, informal agreements lead to pushed release dates,
            eroded margins, and contested final invoices. ScopeGuard gives your team a frictionless way to draft change
            orders and secure client sign-off in 30 seconds.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-stretch">
            <div className="rise flex flex-col sm:block" style={delay(280)}>
              <CtaLink href="/signup" className="w-full sm:w-auto">
                Create Workspace — Free
              </CtaLink>
            </div>
            <div className="rise flex flex-col sm:block" style={delay(340)}>
              <QuietLink href="#workflow-example" className="w-full sm:w-auto">
                See Interactive Approval Demo
              </QuietLink>
            </div>
          </div>

          <ul className="rise mt-8 space-y-2 text-sm text-ink-2" style={delay(420)}>
            {TRUST.map((point) => (
              <li key={point} className="flex items-start gap-2.5">
                <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-6">
          <HeroStage />
        </div>
      </div>
    </section>
  );
}
