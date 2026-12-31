"use client";

import React from "react";
import { Chip } from "@/components/marketing/Chip";
import { Reveal } from "@/components/marketing/Reveal";
import { ApproveArt, BaselineArt, DraftArt, LinkArt } from "@/components/marketing/Illustrations";

export function LandingHowItWorks() {
  const steps = [
    {
      number: "01",
      Art: BaselineArt,
      title: "Set Contract Baseline",
      description:
        "Define your project budget in integer minor units, original delivery deadline, hourly billing rate, and core agreed deliverables.",
      highlight: "Guards your original scope boundaries.",
    },
    {
      number: "02",
      Art: DraftArt,
      title: "Draft Scope Changes in 60s",
      description:
        "Input estimated hours or a fixed fee when requirements drift. ScopeGuard instantly models the revised budget and deadline impact.",
      highlight: "Private internal notes are never shown to clients.",
    },
    {
      number: "03",
      Art: LinkArt,
      title: "Generate Tokenized Link",
      description:
        "Publishing freezes an immutable snapshot and creates a 14-day cryptographic bearer token. Zero client logins or passwords required.",
      highlight: "Fast, friction-free delivery via Slack or email.",
    },
    {
      number: "04",
      Art: ApproveArt,
      title: "Client Approves on Mobile",
      description:
        "The client opens the link, reviews the clear scope comparison, enters their name, and approves with atomic database locking.",
      highlight: "Project rollups and audit log update immediately.",
    },
  ];

  return (
    <section id="how-it-works" className="scroll-mt-20 bg-canvas py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal className="max-w-xl">
          <h2 className="headline text-3xl text-ink sm:text-[2.5rem]">
            How ScopeGuard Protects Your Projects
          </h2>
          <p className="reveal-late mt-4 text-sm text-ink-3">
            A lightweight, transparent operating rhythm that turns ad-hoc scope drift into formal, client-approved milestones.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]">
          <Chip className="h-fit lg:sticky lg:top-24">How it works</Chip>

          <ol className="grid gap-1.5 sm:grid-cols-2">
            {steps.map((step, index) => (
              <Reveal as="li" key={step.number} delay={(index % 2) * 110} className="panel flex flex-col overflow-hidden">
                <div className="h-44 px-6 pt-4">
                  <step.Art />
                </div>
                <div className="-mt-1 flex flex-1 flex-col rounded-2xl bg-surface-2/70 p-5">
                  <p className="text-xs tabular-nums text-ink-3">{step.number}</p>
                  <h3 className="mt-1 text-base font-semibold text-ink">{step.title}</h3>
                  <p className="reveal-late mt-3 flex-1 text-sm leading-relaxed text-ink-2">{step.description}</p>
                  <p className="reveal-late mt-4 text-sm font-medium text-accent">{step.highlight}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
