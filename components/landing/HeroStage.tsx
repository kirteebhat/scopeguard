"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useInView } from "motion/react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatMinorToCurrency } from "@/lib/domain/money";
import { SLIDE } from "@/lib/motion";

/* Sample figures in integer minor units, for illustration only. */
const AGREED = 50000000;
const SIGNED_SINCE = 3000000;
const CHANGE = 5000000;

const STAGES = [
  { key: "draft", label: "Draft", note: "Priced by your team. The client cannot see it yet." },
  { key: "sent", label: "Sent", note: "Waiting for Rachel Green. One link, no account." },
  { key: "approved", label: "Approved", note: "Rachel Green said yes. Deadline moves to 30 Nov 2026." },
] as const;

/** When the example moves to "Sent" and then "Approved" on its own. It is over within five seconds. */
const AUTOPLAY_MS = [1800, 3800];

const money = (minor: number) => formatMinorToCurrency(minor, "INR");

/**
 * A layered picture of the product: the project's scope line, one change request, and the page the
 * client signs. It plays through once, then waits; the stage buttons replay any step.
 */
export function HeroStage() {
  const [stage, setStage] = useState(0);
  // Only changes the visitor asks for are announced; the automatic run stays quiet.
  const [chosen, setChosen] = useState(false);
  const timers = useRef<number[]>([]);
  const figure = useRef<HTMLElement>(null);
  // On a phone the example sits below the fold, so it waits until it can actually be seen.
  const seen = useInView(figure, { once: true, amount: 0.4 });
  const approved = stage === 2;

  useEffect(() => {
    if (!seen) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStage(1);
      return;
    }
    timers.current = AUTOPLAY_MS.map((delay, index) => window.setTimeout(() => setStage(index + 1), delay));
    return () => timers.current.forEach(window.clearTimeout);
  }, [seen]);

  const choose = (next: number) => {
    timers.current.forEach(window.clearTimeout);
    setChosen(true);
    setStage(next);
  };

  const total = AGREED + SIGNED_SINCE + CHANGE;

  return (
    <figure ref={figure} aria-label="Illustrative example of one change request" className="relative mx-auto w-full max-w-xl">
      {/* The project */}
      <div className="rise" style={{ "--d": "150ms" } as React.CSSProperties}>
        <div
          className="depth rounded-2xl border border-line bg-surface/90 p-5 shadow-pop sm:mr-10 sm:p-6"
          style={{ "--depth": "5px" } as React.CSSProperties}
        >
          <p className="text-xs text-ink-3">Illustrative example, not real data</p>
          <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <p className="font-display text-lg font-semibold text-ink">Cloud Logistics Platform</p>
            <p className="text-xl font-semibold tabular-nums text-ink sm:text-2xl">{money(total)}</p>
          </div>
          <p className="text-right text-xs text-ink-3">
            {approved ? "Signed contract total" : "Total if the waiting change is approved"}
          </p>

          {/* The scope line: the last piece turns solid once the client says yes. */}
          <div aria-hidden="true" className="mt-4 flex h-3 gap-0.5">
            <span className="grow-x block rounded-l-sm bg-chart-baseline" style={{ flex: AGREED, "--i": 6 } as React.CSSProperties} />
            <span className="grow-x block bg-chart-approved" style={{ flex: SIGNED_SINCE, minWidth: "0.5rem", "--i": 9 } as React.CSSProperties} />
            <span className="grow-x relative block overflow-hidden rounded-r-sm" style={{ flex: CHANGE, minWidth: "2.5rem", "--i": 11 } as React.CSSProperties}>
              <span className="scope-pending absolute inset-0" />
              <span
                className={cn(
                  "absolute inset-0 origin-left bg-chart-approved transition-transform duration-700 ease-out",
                  approved ? "scale-x-100" : "scale-x-0"
                )}
              />
            </span>
          </div>

          <dl className="mt-3 grid grid-cols-3 gap-3 text-xs">
            <div>
              <dt className="text-ink-3">Agreed contract</dt>
              <dd className="mt-0.5 break-words font-medium tabular-nums text-ink">{money(AGREED)}</dd>
            </div>
            <div>
              <dt className="text-ink-3">Approved since</dt>
              <dd className="mt-0.5 break-words font-medium tabular-nums text-brand-ink">
                {money(approved ? SIGNED_SINCE + CHANGE : SIGNED_SINCE)}
              </dd>
            </div>
            <div>
              <dt className="text-ink-3">Waiting</dt>
              <dd className={cn("mt-0.5 break-words font-medium tabular-nums", approved ? "text-ink-3" : "text-accent")}>
                {money(approved ? 0 : CHANGE)}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* The change request */}
      <div className="rise relative -mt-2 sm:-mt-3 sm:ml-12" style={{ "--d": "330ms" } as React.CSSProperties}>
        <div
          className="depth rounded-2xl border border-line bg-elevated p-4 shadow-pop sm:p-5"
          style={{ "--depth": "11px" } as React.CSSProperties}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-semibold text-ink">Payment gateway, ₹50,000.00 and 15 days</p>
            <div role="group" aria-label="Show the example at each stage" className="flex rounded-lg border border-line p-0.5">
              {STAGES.map((item, index) => (
                <button
                  key={item.key}
                  type="button"
                  aria-pressed={stage === index}
                  onClick={() => choose(index)}
                  className={cn(
                    "relative min-h-9 rounded-md px-3 text-xs font-medium transition-[color,transform] duration-200 active:scale-95",
                    stage === index ? "text-stage" : "text-ink-2 hover:text-ink"
                  )}
                >
                  {stage === index && (
                    <motion.span
                      layoutId="hero-stage"
                      transition={SLIDE}
                      aria-hidden="true"
                      className={cn("absolute inset-0 rounded-md", index === 2 ? "bg-brand" : index === 1 ? "bg-accent" : "bg-ink")}
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </button>
              ))}
            </div>
          </div>
          <p aria-live={chosen ? "polite" : "off"} className="mt-3 min-h-10 text-sm text-ink-2">
            {STAGES[stage].note}
          </p>
        </div>
      </div>

      {/* What the client signs */}
      <div className="rise relative -mt-1 flex justify-end sm:mr-4" style={{ "--d": "520ms" } as React.CSSProperties}>
        <div
          className="depth slip w-[88%] max-w-sm rounded-xl p-4 shadow-pop sm:w-[72%]"
          style={{ "--depth": "18px" } as React.CSSProperties}
        >
          <p className="text-xs opacity-70">The page your client opens</p>
          <div className="mt-2 flex items-end justify-between gap-4 border-b border-dashed border-current pb-2">
            <p
              className={cn(
                "font-display text-lg transition-opacity duration-500",
                approved ? "opacity-100" : "opacity-0"
              )}
            >
              Rachel Green
            </p>
            <span
              aria-hidden="true"
              className={cn(
                "flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[rgb(var(--mint))] text-stage transition-[transform,opacity] duration-500 ease-out",
                approved ? "scale-100 opacity-100" : "scale-50 opacity-0"
              )}
            >
              <Check className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-xs">{approved ? "Signed by name, on record" : stage === 1 ? "Waiting for a signature" : "Not sent yet"}</p>
        </div>
      </div>
    </figure>
  );
}
