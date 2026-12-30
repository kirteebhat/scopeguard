"use client";

import React from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { formatMinorToCurrency } from "@/lib/domain/money";
import { ScopeLine } from "@/components/projects/ScopeLine";
import { ButtonLink, buttonLinkClasses } from "@/components/ui/ButtonLink";

const EXAMPLE = [
  { label: "Agreed contract", minor: 50000000, swatch: "bg-chart-baseline" },
  { label: "Approved since", minor: 3000000, swatch: "bg-chart-approved" },
  { label: "Waiting for the client", minor: 5000000, swatch: "scope-pending" },
];

export function LandingHero() {
  const revisedMinor = EXAMPLE.reduce((total, part) => total + part.minor, 0);

  return (
    <section className="border-b border-line bg-canvas pb-16 pt-12 sm:pb-24 sm:pt-20 lg:pb-28">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-16 lg:px-8">
        <div className="enter">
          <h1 className="text-4xl font-extrabold leading-[1.05] tracking-tight text-ink sm:text-6xl">
            Stop Eating the Cost of Unapproved Client Scope Creep
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-relaxed text-ink-2 sm:text-lg">
            When clients request “just one quick addition” over Slack, informal agreements lead to pushed release dates, eroded margins, and contested final invoices. ScopeGuard gives your team a frictionless way to draft change orders and secure client sign-off in 30 seconds.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink
              href="/signup"
              variant="primary"
              size="lg"
              rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
              className="px-6"
            >
              Create Workspace — Free
            </ButtonLink>

            <a href="#workflow-example" className={buttonLinkClasses("outline", "lg")}>
              See Interactive Approval Demo
            </a>
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-ink-2">
            {[
              "Clients approve on mobile without an account",
              "Immutable version snapshots",
              "No credit card required to start",
            ].map((point) => (
              <li key={point} className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
        </div>

        <figure
          className="panel enter p-6 shadow-lift sm:p-8"
          style={{ "--i": 2 } as React.CSSProperties}
        >
          <figcaption className="text-sm text-ink-3">Illustrative example, not real data</figcaption>
          <p className="mt-3 font-display text-xl font-extrabold text-ink sm:text-2xl">
            Cloud Logistics Platform
          </p>
          <p className="mt-6 text-sm text-ink-2">Total if the waiting change is approved</p>
          <p className="mt-1 break-words font-display text-4xl font-extrabold tracking-tight tabular-nums text-ink sm:text-5xl">
            {formatMinorToCurrency(revisedMinor, "INR")}
          </p>
          <ScopeLine
            baselineMinor={EXAMPLE[0].minor}
            approvedMinor={EXAMPLE[1].minor}
            pendingMinor={EXAMPLE[2].minor}
            currency="INR"
            size="lg"
            className="mt-6"
          />
          <dl className="mt-6 divide-y divide-divider border-t border-divider">
            {EXAMPLE.map((part) => (
              <div key={part.label} className="flex items-center justify-between gap-4 py-3">
                <dt className="flex items-center gap-2 text-sm text-ink-2">
                  <span aria-hidden="true" className={`h-2 w-4 rounded-full ${part.swatch}`} />
                  {part.label}
                </dt>
                <dd className="font-semibold tabular-nums text-ink">
                  {formatMinorToCurrency(part.minor, "INR")}
                </dd>
              </div>
            ))}
          </dl>
        </figure>
      </div>
    </section>
  );
}
