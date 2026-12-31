"use client";

import React from "react";
import {
  CalendarClock,
  CheckCircle2,
  FileText,
  History,
  IndianRupee,
  Link2,
  Mail,
  Send,
  ShieldCheck,
} from "lucide-react";
import { formatMinorToCurrency } from "@/lib/domain/money";
import { ScopeLine } from "@/components/projects/ScopeLine";
import { ButtonLink, buttonLinkClasses } from "@/components/ui/ButtonLink";
import { Marquee } from "@/components/marketing/Marquee";
import { OrbitField, type OrbitIcon } from "@/components/marketing/OrbitField";

const EXAMPLE = [
  { label: "Agreed contract", minor: 50000000, swatch: "bg-chart-baseline" },
  { label: "Approved since", minor: 3000000, swatch: "bg-chart-approved" },
  { label: "Waiting for the client", minor: 5000000, swatch: "scope-pending" },
];

const ORBIT: OrbitIcon[] = [
  { icon: FileText, x: 9, y: 12 },
  { icon: Send, x: 50, y: 3, tone: "mint" },
  { icon: Link2, x: 91, y: 10 },
  { icon: IndianRupee, x: 95, y: 42, tone: "sun" },
  { icon: CalendarClock, x: 92, y: 80 },
  { icon: CheckCircle2, x: 63, y: 97, tone: "mint" },
  { icon: History, x: 22, y: 94 },
  { icon: Mail, x: 5, y: 66, tone: "sun" },
  { icon: ShieldCheck, x: 5, y: 37, tone: "mint" },
];

/** Things the product really does, in the words the app uses for them. */
const CAPABILITIES = [
  "Change orders",
  "One approval link",
  "No client account",
  "Version snapshots",
  "Revised deadlines",
  "Budget rollups",
  "Private internal notes",
  "Activity history",
];

export function LandingHero() {
  const revisedMinor = EXAMPLE.reduce((total, part) => total + part.minor, 0);

  return (
    <section className="overflow-hidden bg-canvas pt-10 sm:pt-16">
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-10">
        <div className="enter">
          <h1 className="headline text-[2.1rem] text-ink sm:text-5xl">
            <span className="block">Stop Eating the Cost of</span>{" "}
            <span className="mt-3 block sm:mt-4">Unapproved Client Scope Creep</span>
          </h1>

          <p className="mt-6 max-w-xl text-sm leading-relaxed text-ink-3 sm:text-base">
            When clients request “just one quick addition” over Slack, informal agreements lead to pushed release dates, eroded margins, and contested final invoices. ScopeGuard gives your team a frictionless way to draft change orders and secure client sign-off in 30 seconds.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/signup" variant="accent" size="lg">
              Create Workspace — Free
            </ButtonLink>

            <a href="#workflow-example" className={buttonLinkClasses("outline", "lg")}>
              See Interactive Approval Demo
            </a>
          </div>

          <ul className="mt-10 grid gap-2 sm:grid-cols-3">
            {[
              "Clients approve on mobile without an account",
              "Immutable version snapshots",
              "No credit card required to start",
            ].map((point) => (
              <li key={point} className="flex items-start gap-2 rounded-xl border border-line px-3 py-3 text-xs text-ink-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-mint" aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
        </div>

        <OrbitField icons={ORBIT} className="mx-auto w-full max-w-xl px-9 py-14 sm:px-12 sm:py-16">
          {/* The green ring the example sits on. */}
          <div
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 -z-10 aspect-square w-[92%] -translate-x-1/2 -translate-y-1/2 rounded-full border-[18px] border-mint sm:border-[26px]"
          />
          <figure className="panel enter p-5 shadow-lift sm:p-6" style={{ "--i": 2 } as React.CSSProperties}>
            <figcaption className="text-xs text-ink-3">Illustrative example, not real data</figcaption>
            <p className="mt-2 text-lg font-semibold text-ink">Cloud Logistics Platform</p>
            <p className="mt-4 text-xs text-ink-2">Total if the waiting change is approved</p>
            <p className="mt-1 break-words text-3xl font-medium tracking-tight tabular-nums text-ink sm:text-4xl">
              {formatMinorToCurrency(revisedMinor, "INR")}
            </p>
            <ScopeLine
              baselineMinor={EXAMPLE[0].minor}
              approvedMinor={EXAMPLE[1].minor}
              pendingMinor={EXAMPLE[2].minor}
              currency="INR"
              size="lg"
              className="mt-4"
            />
            <dl className="mt-4 divide-y divide-divider rounded-xl bg-surface px-3">
              {EXAMPLE.map((part) => (
                <div key={part.label} className="flex items-center justify-between gap-3 py-2.5">
                  <dt className="flex items-center gap-2 text-xs text-ink-2">
                    <span aria-hidden="true" className={`h-2 w-4 rounded-full ${part.swatch}`} />
                    {part.label}
                  </dt>
                  <dd className="text-sm font-semibold tabular-nums text-ink">
                    {formatMinorToCurrency(part.minor, "INR")}
                  </dd>
                </div>
              ))}
            </dl>
          </figure>
        </OrbitField>
      </div>

      <div className="mt-10 sm:mt-14">
        <Marquee items={CAPABILITIES} label="What ScopeGuard handles" />
      </div>
    </section>
  );
}
