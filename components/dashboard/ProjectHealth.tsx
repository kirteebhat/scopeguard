import React from "react";
import Link from "next/link";
import type { DeliverableProgress } from "@/lib/domain/overview";
import { cn } from "@/lib/utils";

const SEGMENTS = [
  { key: "completed", label: "Completed", color: "bg-chart-approved" },
  { key: "inProgress", label: "In progress", color: "bg-chart-raised" },
  { key: "pending", label: "Not started", color: "bg-line-strong/50" },
] as const;

export function DeliverableProgressPanel({
  progress,
  href = "/deliverables",
}: {
  progress: DeliverableProgress;
  href?: string;
}) {
  const total = progress.open + progress.completed;

  return (
    <section aria-labelledby="deliverable-progress-heading" className="panel flex h-full flex-col p-5 sm:p-6">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="deliverable-progress-heading" className="headline text-lg text-ink">
          Deliverable progress
        </h2>
        <Link href={href} className="rounded text-sm font-semibold text-brand-ink hover:underline">
          View all
        </Link>
      </div>

      {progress.percent === null ? (
        <p className="mt-4 text-sm text-ink-2">
          No deliverables yet. Add them from a project&apos;s settings.
        </p>
      ) : (
        <>
          <p className="mt-4 flex items-baseline gap-2">
            <span className="text-4xl font-medium tracking-[-0.03em] text-ink tabular-nums">
              {progress.percent}%
            </span>
            <span className="text-sm text-ink-2">
              {progress.completed} of {total} complete
            </span>
          </p>
          <div aria-hidden="true" className="mt-3 flex h-2.5 gap-0.5 overflow-hidden rounded-full">
            {SEGMENTS.map((segment, index) =>
              progress[segment.key] > 0 ? (
                <span
                  key={segment.key}
                  className={cn("grow-x intro h-full", segment.color)}
                  style={{ width: `${(progress[segment.key] / total) * 100}%`, "--i": index } as React.CSSProperties}
                />
              ) : null
            )}
          </div>
          <dl className="flex flex-wrap gap-x-5 gap-y-1.5 pt-4 text-sm">
            {SEGMENTS.map((segment) => (
              <div key={segment.key} className="flex items-center gap-1.5">
                <span aria-hidden="true" className={cn("h-2.5 w-2.5 rounded-[3px]", segment.color)} />
                <dt className="text-ink-2">{segment.label}</dt>
                <dd className="font-semibold tabular-nums text-ink">{progress[segment.key]}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
    </section>
  );
}
