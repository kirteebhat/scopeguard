"use client";

import React, { useState } from "react";
import type { MonthBucket } from "@/lib/domain/overview";
import { cn } from "@/lib/utils";

const SERIES = [
  { key: "raised", label: "Raised", color: "bg-chart-raised" },
  { key: "approved", label: "Approved", color: "bg-chart-approved" },
  { key: "declined", label: "Declined", color: "bg-chart-declined" },
] as const;

type SeriesKey = (typeof SERIES)[number]["key"];

/** Gridline spacing that reads well, for an axis of counts with four intervals. */
const AXIS_STEPS = [1, 2, 3, 4, 5, 10, 15, 20, 25, 50, 100, 200, 250, 500, 1000];

const monthName = (key: string, style: "short" | "long") =>
  new Date(`${key}-01T00:00:00Z`).toLocaleDateString("en-US", {
    month: style,
    ...(style === "long" ? { year: "numeric" } : {}),
    timeZone: "UTC",
  });

/**
 * Grouped columns per month. The legend switches series on and off; hover or focus a month to read
 * its counts, and the table below carries the same numbers.
 */
export function ChangeActivityChart({ months }: { months: MonthBucket[] }) {
  const [hidden, setHidden] = useState<SeriesKey[]>([]);
  const series = SERIES.filter((s) => !hidden.includes(s.key));
  const any = months.some((m) => SERIES.some((s) => m[s.key] > 0));
  const peak = Math.max(0, ...months.flatMap((m) => series.map((s) => m[s.key])));
  const step = AXIS_STEPS.find((size) => size * 4 >= peak) ?? Math.ceil(peak / 4);
  const top = step * Math.max(1, Math.ceil(peak / step));
  const ticks = Array.from({ length: top / step + 1 }, (_, i) => i * step).reverse();

  const toggle = (key: SeriesKey) =>
    setHidden((current) =>
      current.includes(key)
        ? current.filter((item) => item !== key)
        : // One series always stays on.
          current.length < SERIES.length - 1
          ? [...current, key]
          : current
    );

  return (
    <section aria-labelledby="activity-chart-heading" className="panel flex h-full flex-col p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="activity-chart-heading" className="headline text-xl text-ink">
            Change activity
          </h2>
          <p className="mt-1 text-sm text-ink-2">Change requests over the last six months.</p>
        </div>
        <div role="group" aria-label="Series shown" className="flex flex-wrap gap-1.5">
          {SERIES.map((s) => {
            const on = !hidden.includes(s.key);
            return (
              <button
                key={s.key}
                type="button"
                aria-pressed={on}
                onClick={() => toggle(s.key)}
                className={cn(
                  "inline-flex min-h-9 items-center gap-2 rounded-lg border px-3 text-xs font-medium transition-colors",
                  on ? "border-line-strong text-ink" : "border-line text-ink-3 hover:text-ink"
                )}
              >
                <span aria-hidden="true" className={cn("h-2.5 w-2.5 rounded-[3px]", on ? s.color : "border border-line-strong")} />
                {s.label}
              </button>
            );
          })}
        </div>
      </div>

      {!any ? (
        <p className="flex flex-1 items-center justify-center py-12 text-center text-sm text-ink-2">
          No change request was raised or decided in the last six months.
        </p>
      ) : (
        <>
          <div className="mt-5 flex min-h-44 flex-1 gap-3">
            <div aria-hidden="true" className="flex flex-col justify-between pb-6 text-right text-xs tabular-nums text-ink-3">
              {ticks.map((tick) => (
                <span key={tick} className="h-0 leading-none">
                  {tick}
                </span>
              ))}
            </div>

            <div className="flex min-w-0 flex-1 flex-col">
              <div className="relative flex-1">
                <div aria-hidden="true" className="absolute inset-0 flex flex-col justify-between">
                  {ticks.map((tick) => (
                    <span key={tick} className={cn("h-px", tick === 0 ? "bg-line-strong/60" : "bg-divider")} />
                  ))}
                </div>

                <ul className="absolute inset-0 flex items-stretch">
                  {months.map((month, index) => (
                    <li key={month.key} className="relative flex-1">
                      <div
                        role="img"
                        tabIndex={0}
                        aria-label={`${monthName(month.key, "long")}: ${month.raised} raised, ${month.approved} approved, ${month.declined} declined`}
                        className="group flex h-full items-end justify-center gap-0.5 rounded-lg px-1 outline-offset-0 transition-colors hover:bg-surface-2/60"
                      >
                        {series.map((s) => (
                          <span
                            key={s.key}
                            className={cn(
                              "grow-y intro w-full max-w-4 rounded-t-[4px] transition-[height] duration-300 ease-out",
                              s.color
                            )}
                            style={{ height: `${(month[s.key] / top) * 100}%`, "--i": index } as React.CSSProperties}
                          />
                        ))}
                        <span
                          aria-hidden="true"
                          className={cn(
                            "pointer-events-none absolute bottom-full z-10 mb-1 w-max rounded-lg border border-line bg-elevated px-3 py-2 text-xs text-ink opacity-0 shadow-pop transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100",
                            index === 0 ? "left-0" : index === months.length - 1 ? "right-0" : "left-1/2 -translate-x-1/2"
                          )}
                        >
                          <span className="block font-semibold">{monthName(month.key, "long")}</span>
                          {SERIES.map((s) => (
                            <span key={s.key} className="mt-0.5 flex items-center justify-between gap-4">
                              <span className="flex items-center gap-1.5 text-ink-2">
                                <span className={cn("h-2 w-2 rounded-[2px]", s.color)} />
                                {s.label}
                              </span>
                              <span className="font-semibold tabular-nums">{month[s.key]}</span>
                            </span>
                          ))}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              <div aria-hidden="true" className="flex h-6 items-end text-xs text-ink-3">
                {months.map((month) => (
                  <span key={month.key} className="flex-1 text-center">
                    {monthName(month.key, "short")}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <details className="mt-3 text-sm">
            <summary className="w-fit cursor-pointer rounded text-xs font-medium text-ink-2 hover:text-ink">
              View as table
            </summary>
            <div className="mt-2 overflow-x-auto">
              <table className="w-full text-left text-xs tabular-nums">
                <thead className="text-ink-3">
                  <tr>
                    <th scope="col" className="py-1 pr-3 font-medium">Month</th>
                    {SERIES.map((s) => (
                      <th key={s.key} scope="col" className="py-1 pr-3 font-medium">
                        {s.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-divider text-ink">
                  {months.map((month) => (
                    <tr key={month.key}>
                      <th scope="row" className="py-1 pr-3 font-normal">{monthName(month.key, "long")}</th>
                      {SERIES.map((s) => (
                        <td key={s.key} className="py-1 pr-3">{month[s.key]}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </>
      )}
    </section>
  );
}
