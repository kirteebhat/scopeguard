import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import type { WorkspaceChangeRequest, WorkspaceDeliverable } from "@/lib/data/overview";
import { formatMinorToCurrency } from "@/lib/domain/money";
import type { DeliverableProgress } from "@/lib/domain/overview";
import { cn } from "@/lib/utils";

const LIMIT = 6;

const REQUEST_STATUS: Record<WorkspaceChangeRequest["status"], { label: string; badge: BadgeVariant }> = {
  draft: { label: "Draft", badge: "draft" },
  pending_approval: { label: "With client", badge: "pending" },
  approved: { label: "Approved", badge: "approved" },
  rejected: { label: "Rejected", badge: "rejected" },
  withdrawn: { label: "Withdrawn", badge: "withdrawn" },
};

const SEGMENTS = [
  { key: "completed", label: "Completed", color: "bg-chart-approved" },
  { key: "inProgress", label: "In progress", color: "bg-chart-raised" },
  { key: "pending", label: "Not started", color: "bg-line-strong/50" },
] as const;

function ViewAll({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold text-brand-ink hover:underline">
      View all
      <span className="sr-only"> {label}</span>
      <ArrowRight aria-hidden="true" className="h-4 w-4" />
    </Link>
  );
}

/** Deliverables still open, work in progress first. */
export function OpenDeliverables({
  deliverables,
  progress,
}: {
  deliverables: WorkspaceDeliverable[];
  progress: DeliverableProgress;
}) {
  const open = [
    ...deliverables.filter((d) => d.status === "in_progress"),
    ...deliverables.filter((d) => d.status === "pending"),
  ];
  const total = progress.open + progress.completed;

  return (
    <section aria-labelledby="deliverables-heading" className="panel flex h-full flex-col overflow-hidden">
      <div className="px-5 pt-5 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="deliverables-heading" className="headline text-xl text-ink">
            Deliverables
          </h2>
          <ViewAll href="/deliverables" label="deliverables" />
        </div>
        {total > 0 && (
          <>
            <div aria-hidden="true" className="mt-3 flex h-2 gap-0.5 overflow-hidden rounded-full">
              {SEGMENTS.map((segment) =>
                progress[segment.key] > 0 ? (
                  <span key={segment.key} className={cn("grow-x intro h-full", segment.color)} style={{ flex: `${progress[segment.key]} 1 0%` }} />
                ) : null
              )}
            </div>
            <dl className="flex flex-wrap gap-x-4 gap-y-1 py-3 text-xs">
              {SEGMENTS.map((segment) => (
                <div key={segment.key} className="flex items-center gap-1.5">
                  <span aria-hidden="true" className={cn("h-2 w-2 rounded-[2px]", segment.color)} />
                  <dt className="text-ink-2">{segment.label}</dt>
                  <dd className="font-semibold tabular-nums text-ink">{progress[segment.key]}</dd>
                </div>
              ))}
            </dl>
          </>
        )}
      </div>

      {open.length === 0 ? (
        <p className="border-t border-divider px-5 py-10 text-center text-sm text-ink-2 sm:px-6">
          {total === 0 ? "No deliverables yet. Add them from a project's settings." : "Every deliverable is done."}
        </p>
      ) : (
        <ul className="divide-y divide-divider border-t border-divider">
          {open.slice(0, LIMIT).map((item) => (
            <li key={item.id}>
              <Link href={`/projects/${item.projectId}`} className="group flex items-center gap-3 px-5 py-3 transition-colors hover:bg-surface-2/60 focus-visible:-outline-offset-2 sm:px-6">
                <span
                  aria-hidden="true"
                  className={cn("h-8 w-1 shrink-0 rounded-full", item.status === "in_progress" ? "bg-chart-raised" : "bg-line-strong/50")}
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-ink">{item.title}</span>
                  <span className="block truncate text-xs text-ink-3">{item.projectName}</span>
                </span>
                <span className="shrink-0 text-xs text-ink-2">{item.status === "in_progress" ? "In progress" : "Not started"}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** The change requests touched most recently. */
export function LatestRequests({ requests }: { requests: WorkspaceChangeRequest[] }) {
  const latest = [...requests].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, LIMIT);

  return (
    <section aria-labelledby="requests-heading" className="panel flex h-full flex-col overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-5 pb-3 sm:px-6">
        <h2 id="requests-heading" className="headline text-xl text-ink">
          Latest change requests
        </h2>
        <ViewAll href="/change-requests" label="change requests" />
      </div>

      {latest.length === 0 ? (
        <p className="border-t border-divider px-5 py-10 text-center text-sm text-ink-2 sm:px-6">
          No change requests yet. When a client asks for more than was agreed, price it here.
        </p>
      ) : (
        <ul className="divide-y divide-divider border-t border-divider">
          {latest.map((request) => (
            <li key={request.id}>
              <Link href={`/changes/${request.id}`} className={cn("grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-5 py-3 transition-colors hover:bg-surface-2/60 focus-visible:-outline-offset-2 sm:px-6", request.status === "pending_approval" && "bg-warning-soft/40")}>
                <span className="truncate text-sm font-semibold text-ink">{request.title}</span>
                <span className="justify-self-end text-sm font-semibold tabular-nums text-ink">
                  {formatMinorToCurrency(request.costMinor, request.currency)}
                </span>
                <span className="truncate text-xs text-ink-3">
                  {request.projectName}
                  {request.requestedBy ? `, raised by ${request.requestedBy}` : ""}
                </span>
                <span className="justify-self-end">
                  <Badge variant={REQUEST_STATUS[request.status].badge} showIcon={false}>
                    {REQUEST_STATUS[request.status].label}
                  </Badge>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
