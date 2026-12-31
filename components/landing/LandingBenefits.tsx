"use client";

import React from "react";
import {
  ShieldCheck,
  Zap,
  Lock,
  Coins,
  FileCheck,
  Cpu,
} from "lucide-react";
import { Reveal } from "@/components/marketing/Reveal";

export function LandingBenefits() {
  const benefits = [
    {
      Icon: Zap,
      title: "Zero Client Friction",
      description:
        "Clients review and authorize change proposals on any mobile browser without creating an account, remembering a password, or downloading an app.",
    },
    {
      Icon: FileCheck,
      title: "Immutable Audit Snapshots",
      description:
        "Approved proposals are permanently frozen into immutable database snapshots. Scope specifications, costs, and deadlines cannot be altered retroactively.",
    },
    {
      Icon: Cpu,
      title: "Integer-Precision Financial Math",
      description:
        "Monetary values are stored exclusively as integer minor units (paise/cents) with deterministic half-up rounding, eliminating floating-point rounding errors.",
    },
    {
      Icon: Coins,
      title: "Multi-Currency Segregation",
      description:
        "In accordance with sound accounting principles, amounts in USD, EUR, INR, and GBP are aggregated and displayed strictly grouped by currency, never summed across exchange rates.",
    },
    {
      Icon: Lock,
      title: "Strict Boundary Isolation",
      description:
        "Private agency notes, margin calculations, and internal discussions are completely isolated and stripped before generating client-facing proposal payloads.",
    },
    {
      Icon: ShieldCheck,
      title: "Atomic Concurrency Locking",
      description:
        "Database-level atomic row locking prevents race conditions and accidental duplicate decisions if a client double-clicks or opens multiple browser tabs.",
    },
  ];

  return (
    <section id="benefits" className="scroll-mt-20 bg-canvas py-16 sm:py-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <Reveal className="max-w-2xl">
          <h2 className="headline text-2xl text-ink sm:text-[2rem]">Built for Real Agency Workflows</h2>
          <p className="reveal-late mt-4 text-sm text-ink-3">
            Engineered with strict security boundaries, financial precision, and zero fluff to keep your client relationships transparent and professional.
          </p>
        </Reveal>

        <ul className="mt-10 space-y-6">
          {benefits.map(({ Icon, title, description }, index) => (
            <li
              key={title}
              // Each card sticks a little lower than the one before, so the pile stays visible.
              className="panel grid bg-surface [@media(min-width:768px)_and_(min-height:640px)]:sticky md:grid-cols-2"
              style={{ top: `${5 + index * 0.6}rem`, backgroundColor: "rgb(var(--canvas))" }}
            >
              <div
                aria-hidden="true"
                className={`m-0.5 flex min-h-[11rem] items-center justify-center rounded-2xl md:min-h-[14rem] ${
                  index % 2 === 0 ? "bg-deep text-on-deep" : "bg-face text-ink"
                }`}
              >
                <span
                  className={`flex h-24 w-24 items-center justify-center rounded-full border ${index % 2 === 0 ? "border-on-deep/20" : "border-line-strong/50"}`}
                >
                  <Icon className={`h-10 w-10 ${index % 2 === 0 ? "text-mint" : "text-sun"}`} strokeWidth={1.5} />
                </span>
              </div>
              <div className="flex flex-col justify-center p-6 sm:p-8">
                <h3 className="text-xl leading-snug text-accent">{title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-ink-2">{description}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
