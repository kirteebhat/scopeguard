"use client";

import React from "react";
import { FolderPlus, FileText, Send, CheckCircle2 } from "lucide-react";

export function LandingHowItWorks() {
  const steps = [
    {
      number: "01",
      icon: <FolderPlus aria-hidden="true" className="w-5 h-5 text-brand" />,
      title: "Set Contract Baseline",
      description:
        "Define your project budget in integer minor units, original delivery deadline, hourly billing rate, and core agreed deliverables.",
      highlight: "Guards your original scope boundaries.",
    },
    {
      number: "02",
      icon: <FileText aria-hidden="true" className="w-5 h-5 text-brand" />,
      title: "Draft Scope Changes in 60s",
      description:
        "Input estimated hours or a fixed fee when requirements drift. ScopeGuard instantly models the revised budget and deadline impact.",
      highlight: "Private internal notes are never shown to clients.",
    },
    {
      number: "03",
      icon: <Send aria-hidden="true" className="w-5 h-5 text-brand" />,
      title: "Generate Tokenized Link",
      description:
        "Publishing freezes an immutable snapshot and creates a 14-day cryptographic bearer token. Zero client logins or passwords required.",
      highlight: "Fast, friction-free delivery via Slack or email.",
    },
    {
      number: "04",
      icon: <CheckCircle2 aria-hidden="true" className="w-5 h-5 text-brand" />,
      title: "Client Approves on Mobile",
      description:
        "The client opens the link, reviews the clear scope comparison, enters their name, and approves with atomic database locking.",
      highlight: "Project rollups and audit log update immediately.",
    },
  ];

  return (
    <section id="how-it-works" className="scroll-mt-24 border-b border-line bg-surface py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-extrabold tracking-tight text-ink sm:text-5xl">
            How ScopeGuard Protects Your Projects
          </h2>
          <p className="mt-4 text-base text-ink-2 sm:text-lg">
            A lightweight, transparent operating rhythm that turns ad-hoc scope drift into formal, client-approved milestones.
          </p>
        </div>

        <ol className="mt-14 grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <li key={step.number} className="flex flex-col border-t-2 border-line pt-6">
              <div className="flex items-center justify-between">
                <span className="font-display text-4xl font-extrabold tabular-nums text-brand">
                  {step.number}
                </span>
                <span aria-hidden="true">{step.icon}</span>
              </div>
              <h3 className="mt-5 text-lg font-bold text-ink">{step.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-2">{step.description}</p>
              <p className="mt-5 text-sm font-semibold text-ink">{step.highlight}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
