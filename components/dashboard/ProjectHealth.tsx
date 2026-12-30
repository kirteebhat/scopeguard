import React from "react";
import Link from "next/link";
import type { DeliverableProgress } from "@/lib/domain/overview";
import type { ProjectStatus } from "@/lib/data/projects";
import { cn } from "@/lib/utils";

const STATUSES: Array<{ key: ProjectStatus; label: string }> = [
  { key: "active", label: "Active" },
  { key: "on_hold", label: "On hold" },
  { key: "completed", label: "Completed" },
  { key: "archived", label: "Archived" },
];

/** How projects are spread across statuses. One measure, so one colour. */
export function ProjectStatusPanel({ counts }: { counts: Record<ProjectStatus, number> }) {
  const total = STATUSES.reduce((sum, status) => sum + counts[status.key], 0);

  return (
    <section aria-labelledby="project-status-heading" className="panel h-full p-5 sm:p-6">
      <h2 id="project-status-heading" className="text-lg font-bold tracking-tight text-ink">
        Project status
      </h2>
      <dl className="mt-4 space-y-3">
        {STATUSES.map((status, index) => (
          <div key={status.key} className="grid grid-cols-[6rem_1fr_2rem] items-center gap-3 text-sm">
            <dt className="text-ink-2">{status.label}</dt>
            <dd aria-hidden="true" className="h-2 rounded-full bg-surface-2">
              <span
                className="grow-x intro block h-full rounded-full bg-chart-baseline"
                style={
                  {
                    width: `${total === 0 ? 0 : (counts[status.key] / total) * 100}%`,
                    "--i": index,
                  } as React.CSSProperties
                }
              />
            </dd>
            <dd className="text-right font-semibold tabular-nums text-ink">{counts[status.key]}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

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
        <h2 id="deliverable-progress-heading" className="text-lg font-bold tracking-tight text-ink">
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
            <span className="font-display text-4xl font-extrabold tracking-[-0.03em] text-ink tabular-nums">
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
