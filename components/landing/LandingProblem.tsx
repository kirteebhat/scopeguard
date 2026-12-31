"use client";

import React, { useRef, useState } from "react";
import { Flashlight } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePointerVars } from "@/lib/use-pointer-vars";

/* Made-up examples of the kind of message that adds work without adding it to the contract. */
const REQUESTS = [
  { source: "Chat message", quote: "Can you just add gift cards to checkout?", missing: "Not priced" },
  { source: "Email reply", quote: "Small thing: it has to work offline too.", missing: "Deadline unchanged" },
  { source: "Said on a call", quote: "We assumed dark mode was part of launch.", missing: "Nothing in writing" },
  { source: "Friday, 5 pm", quote: "One quick addition before the release?", missing: "Nobody signed it" },
];

const CONSEQUENCES = [
  { title: "Pushed Release Dates", text: "The extra work lands on the same deadline." },
  { title: "Eroded Margins", text: "Hours go into features the budget never included." },
  { title: "Contested Final Invoices", text: "Nobody can point to where it was agreed." },
];

/* Both boards share this layout exactly, so what the beam reveals lines up with what is under it. */
const BOARD = "grid gap-3 [grid-area:1/1] sm:grid-cols-2 sm:gap-5 lg:gap-x-20 lg:gap-y-8";
const SLIP = "rounded-xl border p-4 sm:p-5 sm:even:translate-y-6";
const BOARD_PADDING = "p-4 sm:p-8 lg:p-12";

/** Chapter one: the requests are in the dark until a light finds what is missing from each. */
export function LandingProblem() {
  const ref = useRef<HTMLDivElement>(null);
  const [litAll, setLitAll] = useState(false);
  usePointerVars(ref);

  return (
    <section aria-labelledby="problem-heading" className="on-stage pb-28 pt-8 sm:pb-36">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 id="problem-heading" className="headline text-3xl text-ink sm:text-5xl">
            Scope Grows in the Chat, Not in the Contract
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-2 sm:text-lg">
            Each request sounds small. Put a light on it and see what never got written down.
          </p>
        </div>

        {/* The light starts on the first request, so the idea is visible before anything moves. */}
        <div
          ref={ref}
          data-lit={litAll ? "all" : "beam"}
          className="relative mt-10 overflow-hidden rounded-3xl border border-line [--mx:18%] [--my:30%]"
        >
          <div aria-hidden="true" className="beam-grid" />
          <div aria-hidden="true" className="beam" />

          <div className={cn("relative", BOARD_PADDING)}>
            <div className="grid sm:pb-6">
              <ul aria-label="Example requests" className={BOARD}>
                {REQUESTS.map((request) => (
                  <li key={request.source} className={cn(SLIP, "border-line bg-surface/70")}>
                    <p className="text-xs text-ink-3">{request.source}</p>
                    <p className="mt-1.5 font-display text-lg leading-snug text-ink sm:text-xl">“{request.quote}”</p>
                    <p className="mt-3 h-7">
                      <span className="sr-only">{request.missing}</span>
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm text-ink-3">
              <p>
                Made-up examples.{" "}
                <span className="[@media(hover:none)]:hidden">Move your pointer across the board.</span>
                <span className="hidden [@media(hover:none)]:inline">Tap the board to move the light.</span>
              </p>
              <button
                type="button"
                aria-pressed={litAll}
                onClick={() => setLitAll((value) => !value)}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line px-4 font-medium text-ink transition-colors hover:border-line-strong hover:bg-surface-2 active:bg-surface-2 motion-reduce:hidden [@media(hover:none)]:hidden"
              >
                <Flashlight aria-hidden="true" className="h-4 w-4" />
                {litAll ? "Back to the Flashlight" : "Turn On All the Lights"}
              </button>
            </div>
          </div>

          {/* Covers the whole board, so the mask and the beam share one set of coordinates. */}
          <div aria-hidden="true" className={cn("beam-reveal pointer-events-none absolute inset-0", BOARD_PADDING)}>
            <div className="grid sm:pb-6">
              <ul className={BOARD}>
                {REQUESTS.map((request) => (
                  <li key={request.source} className={cn(SLIP, "border-accent/70")}>
                    <p className="invisible text-xs">{request.source}</p>
                    <p className="invisible mt-1.5 font-display text-lg leading-snug sm:text-xl">“{request.quote}”</p>
                    <p className="mt-3 flex h-7 items-center">
                      <span className="rounded-md bg-accent px-2.5 py-1 text-xs font-semibold text-stage">{request.missing}</span>
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <ul className="mt-12 grid gap-6 sm:grid-cols-3">
          {CONSEQUENCES.map((item) => (
            <li key={item.title} className="border-t border-line pt-4">
              <p className="font-display text-lg font-semibold text-ink">{item.title}</p>
              <p className="mt-1 text-sm leading-relaxed text-ink-2">{item.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
