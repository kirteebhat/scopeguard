"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { cn } from "@/lib/utils";
import { SWAP } from "@/lib/motion";
import { StoryPreview, type PreviewKey } from "./StoryPreviews";

interface Block {
  key: PreviewKey;
  /** Set on the first block of a chapter. */
  chapter?: { title: string; lead: string };
  /** One of the four real steps, in order. */
  step?: { number: string; title: string; description: string; highlight: string };
  note?: { description: string; highlight: string };
}

const BLOCKS: Block[] = [
  {
    key: "baseline",
    chapter: { title: "Bring Everything Together", lead: "One project holds what you and your client agreed." },
    step: {
      number: "01",
      title: "Set Contract Baseline",
      description:
        "Define your project budget in integer minor units, original delivery deadline, hourly billing rate, and core agreed deliverables.",
      highlight: "Guards your original scope boundaries.",
    },
  },
  {
    key: "deliverables",
    chapter: { title: "Make Deliverables Visible", lead: "Agreed outputs, written down and tracked." },
    note: {
      description:
        "Every deliverable sits on the project with a status, so a new request can be checked against something concrete.",
      highlight: "A change request can name the deliverable it affects.",
    },
  },
  {
    key: "draft",
    chapter: { title: "Control Scope Changes", lead: "From a passing request to a signed change order." },
    step: {
      number: "02",
      title: "Draft Scope Changes in 60s",
      description:
        "Input estimated hours or a fixed fee when requirements drift. ScopeGuard instantly models the revised budget and deadline impact.",
      highlight: "Private internal notes are never shown to clients.",
    },
  },
  {
    key: "link",
    step: {
      number: "03",
      title: "Generate Tokenized Link",
      description:
        "Publishing freezes an immutable snapshot and creates a 14-day cryptographic bearer token. Zero client logins or passwords required.",
      highlight: "Fast, friction-free delivery via Slack or email.",
    },
  },
  {
    key: "approve",
    step: {
      number: "04",
      title: "Client Approves on Mobile",
      description:
        "The client opens the link, reviews the clear scope comparison, enters their name, and approves with atomic database locking.",
      highlight: "Project rollups and audit log update immediately.",
    },
  },
  {
    key: "history",
    chapter: { title: "Keep Everyone Aligned", lead: "Your paper trail for every change." },
    note: {
      description:
        "Each request a client makes becomes a written proposal with a price, a date and their decision. Nothing is left to memory or a chat thread.",
      highlight: "The rule is simple: no extra work without a recorded yes.",
    },
  },
];

/** The block crossing the middle of the screen. */
function useCurrentBlock(list: React.RefObject<HTMLOListElement | null>) {
  const [current, setCurrent] = useState<PreviewKey>(BLOCKS[0]!.key);

  useEffect(() => {
    const items = list.current?.querySelectorAll<HTMLElement>("[data-block]");
    if (!items) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setCurrent((entry.target as HTMLElement).dataset.block as PreviewKey);
        }
      },
      { rootMargin: "-48% 0px -48% 0px" }
    );
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, [list]);

  return current;
}

/**
 * Chapters two to five. On a wide screen the preview stays put and changes as each part of the
 * story reaches the middle; on a narrow one every part carries its own preview.
 */
export function LandingHowItWorks() {
  const list = useRef<HTMLOListElement>(null);
  const current = useCurrentBlock(list);
  const { scrollYProgress } = useScroll({ target: list, offset: ["start center", "end center"] });
  const fill = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });

  return (
    <section id="how-it-works" aria-labelledby="story-heading" className="paper sheet scroll-mt-12 pt-16 sm:pt-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 id="story-heading" className="headline text-3xl text-ink sm:text-5xl">
            How ScopeGuard Protects Your Projects
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-2 sm:text-lg">
            A lightweight, transparent operating rhythm that turns ad-hoc scope drift into formal, client-approved
            milestones.
          </p>
        </div>

        <div className="mt-10 lg:mt-4 lg:grid lg:grid-cols-12 lg:gap-12">
          <div className="relative pl-6 sm:pl-10 lg:col-span-6">
            {/* The scope line again, filling as the story is read. */}
            <span aria-hidden="true" className="absolute bottom-0 left-0 top-0 w-0.5 bg-line" />
            <motion.span aria-hidden="true" className="absolute bottom-0 left-0 top-0 w-0.5 origin-top bg-brand" style={{ scaleY: fill }} />

            <ol ref={list}>
              {BLOCKS.map((block) => {
                const active = current === block.key;
                return (
                  <li
                    key={block.key}
                    data-block={block.key}
                    className="flex flex-col justify-center py-10 lg:min-h-[64vh] lg:py-12"
                  >
                    <div data-active={active || undefined} className="group">
                      {block.chapter && (
                        <div className="mb-6">
                          <h3 className="headline text-2xl text-ink sm:text-[2rem]">{block.chapter.title}</h3>
                          <p className="mt-2 text-base text-ink-2">{block.chapter.lead}</p>
                        </div>
                      )}

                      {block.step && (
                        <div className="grid grid-cols-[auto_1fr] gap-x-4">
                          <span
                            className={cn(
                              "flex h-7 w-9 items-center justify-center rounded-md border font-display text-sm font-semibold tabular-nums transition-colors duration-300",
                              active ? "border-brand bg-brand text-on-brand" : "border-line text-ink-3"
                            )}
                          >
                            {block.step.number}
                          </span>
                          <div>
                            <h4 className="font-display text-lg font-semibold text-ink">{block.step.title}</h4>
                            <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-3 transition-colors duration-300 group-data-[active]:text-ink-2 max-lg:text-ink-2">
                              {block.step.description}
                            </p>
                            <p className="mt-3 text-sm font-medium text-ink">{block.step.highlight}</p>
                          </div>
                        </div>
                      )}

                      {block.note && (
                        <div>
                          <p className="max-w-md text-sm leading-relaxed text-ink-3 transition-colors duration-300 group-data-[active]:text-ink-2 max-lg:text-ink-2">
                            {block.note.description}
                          </p>
                          <p className="mt-3 text-sm font-medium text-ink">{block.note.highlight}</p>
                        </div>
                      )}
                    </div>

                    <div className="mt-6 max-w-md lg:hidden">
                      <StoryPreview name={block.key} />
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          <div className="hidden lg:col-span-6 lg:block">
            <div className="sticky top-16 flex h-[calc(100vh-4rem)] items-center justify-center">
              <div className="w-full max-w-md">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div key={current} {...SWAP}>
                    <StoryPreview name={current} />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
