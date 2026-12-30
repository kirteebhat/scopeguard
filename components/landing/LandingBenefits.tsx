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

export function LandingBenefits() {
  const benefits = [
    {
      icon: <Zap aria-hidden="true" className="w-5 h-5 text-brand" />,
      title: "Zero Client Friction",
      description:
        "Clients review and authorize change proposals on any mobile browser without creating an account, remembering a password, or downloading an app.",
    },
    {
      icon: <FileCheck aria-hidden="true" className="w-5 h-5 text-brand" />,
      title: "Immutable Audit Snapshots",
      description:
        "Approved proposals are permanently frozen into immutable database snapshots. Scope specifications, costs, and deadlines cannot be altered retroactively.",
    },
    {
      icon: <Cpu aria-hidden="true" className="w-5 h-5 text-brand" />,
      title: "Integer-Precision Financial Math",
      description:
        "Monetary values are stored exclusively as integer minor units (paise/cents) with deterministic half-up rounding, eliminating floating-point rounding errors.",
    },
    {
      icon: <Coins aria-hidden="true" className="w-5 h-5 text-brand" />,
      title: "Multi-Currency Segregation",
      description:
        "In accordance with sound accounting principles, amounts in USD, EUR, INR, and GBP are aggregated and displayed strictly grouped by currency, never summed across exchange rates.",
    },
    {
      icon: <Lock aria-hidden="true" className="w-5 h-5 text-brand" />,
      title: "Strict Boundary Isolation",
      description:
        "Private agency notes, margin calculations, and internal discussions are completely isolated and stripped before generating client-facing proposal payloads.",
    },
    {
      icon: <ShieldCheck aria-hidden="true" className="w-5 h-5 text-brand" />,
      title: "Atomic Concurrency Locking",
      description:
        "Database-level atomic row locking prevents race conditions and accidental duplicate decisions if a client double-clicks or opens multiple browser tabs.",
    },
  ];

  return (
    <section id="benefits" className="scroll-mt-24 border-b border-line bg-surface py-20 sm:py-28">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:px-8">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 className="text-3xl font-extrabold tracking-tight text-ink sm:text-5xl">
            Built for Real Agency Workflows
          </h2>
          <p className="mt-4 text-base text-ink-2 sm:text-lg">
            Engineered with strict security boundaries, financial precision, and zero fluff to keep your client relationships transparent and professional.
          </p>
        </div>

        <ul className="divide-y divide-line border-y border-line">
          {benefits.map((benefit) => (
            <li key={benefit.title} className="flex gap-4 py-6 sm:gap-6">
              <span
                aria-hidden="true"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft"
              >
                {benefit.icon}
              </span>
              <div className="min-w-0">
                <h3 className="text-lg font-bold text-ink">{benefit.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-2">{benefit.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
