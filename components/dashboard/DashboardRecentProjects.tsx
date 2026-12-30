import React from "react";
import Link from "next/link";
import { ArrowRight, Clock, ListChecks, Plus } from "lucide-react";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { ScopeLine, ScopeLegend } from "@/components/projects/ScopeLine";
import { formatMinorToCurrency } from "@/lib/domain/money";
import type { DashboardProjectItem } from "@/lib/data/dashboard";
import type { DeliverableProgress } from "@/lib/domain/overview";

interface DashboardRecentProjectsProps {
  projects: DashboardProjectItem[];
  progress?: Record<string, DeliverableProgress>;
}

const statusVariant: Record<string, BadgeVariant> = {
  active: "success",
  completed: "info",
  on_hold: "warning",
  archived: "default",
};

function formatRelativeTime(isoString: string): string {
  const minutes = Math.floor((Date.now() - new Date(isoString).getTime()) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(isoString).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

/** Server component: relative times render once, so they cannot mismatch on hydration. */
export function DashboardRecentProjects({ projects, progress = {} }: DashboardRecentProjectsProps) {
  return (
    <section aria-labelledby="recent-projects-heading" className="panel overflow-hidden">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-divider p-5 sm:px-6">
        <div>
          <h2 id="recent-projects-heading" className="text-lg font-bold tracking-tight text-ink">
            Recently Updated Projects
          </h2>
          <p className="mt-0.5 text-sm text-ink-2">Agreed value and what has been added since.</p>
        </div>
        <ButtonLink href="/projects" variant="ghost" size="sm" rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}>
          View All
        </ButtonLink>
      </div>

      {projects.length === 0 ? (
        <p className="p-8 text-center text-sm text-ink-2">No projects found in this workspace.</p>
      ) : (
        <>
          <ul className="divide-y divide-divider">
            {projects.map((p, index) => (
              <li key={p.id} className="relative p-5 transition-colors hover:bg-surface-2/40 sm:px-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    {/* The stretched link makes the whole row open the project. */}
                    <Link
                      href={`/projects/${p.id}`}
                      className="font-display text-base font-bold tracking-tight text-ink after:absolute after:inset-0 hover:text-brand-ink"
                    >
                      {p.name}
                    </Link>
                    <p className="truncate text-sm text-ink-2">{p.clientName}</p>
                  </div>
                  <Badge variant={statusVariant[p.status] ?? "default"} className="shrink-0 capitalize">
                    {p.status.replace("_", " ")}
                  </Badge>
                </div>

                <ScopeLine
                  baselineMinor={p.budgetMinor}
                  approvedMinor={p.approvedExtraMinor}
                  currency={p.currency}
                  index={index}
                  className="mt-3.5"
                />

                <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs text-ink-2">
                  <ProjectCompletion progress={progress[p.id]} />
                  {/* Sits above the stretched row link. */}
                  <span className="relative z-10 flex items-center gap-1">
                    <Link
                      href={`/projects/${p.id}/changes`}
                      className="rounded-md px-2 py-1.5 font-semibold text-brand-ink hover:bg-brand-soft"
                      aria-label={`Change requests for ${p.name}`}
                    >
                      Changes
                    </Link>
                    <Link
                      href={`/changes/new?projectId=${p.id}`}
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 font-semibold text-brand-ink hover:bg-brand-soft"
                      aria-label={`New change request for ${p.name}`}
                    >
                      <Plus aria-hidden="true" className="h-3.5 w-3.5" />
                      New change
                    </Link>
                  </span>
                </div>

                <dl className="mt-3 flex flex-wrap items-baseline gap-x-6 gap-y-1.5 text-sm">
                  <div className="flex items-baseline gap-2">
                    <dt className="text-xs text-ink-3">Revised Budget</dt>
                    <dd className="font-semibold tabular-nums text-ink">
                      {formatMinorToCurrency(p.revisedBudgetMinor, p.currency)}
                    </dd>
                    {p.approvedExtraMinor > 0 && (
                      <dd className="text-xs font-medium tabular-nums text-accent-ink">
                        +{formatMinorToCurrency(p.approvedExtraMinor, p.currency)}
                      </dd>
                    )}
                  </div>
                  <div className="flex items-baseline gap-2">
                    <dt className="text-xs text-ink-3">Due</dt>
                    <dd className="font-medium tabular-nums text-ink">{p.revisedDeadline}</dd>
                    {p.deltaDays > 0 && (
                      <dd className="text-xs font-medium text-warning-ink">+{p.deltaDays}d</dd>
                    )}
                  </div>
                  <div className="ml-auto flex items-center gap-3">
                    {p.pendingRequestsCount > 0 && (
                      <div>
                        <dt className="sr-only">Pending change requests</dt>
                        <dd>
                          <Badge variant="pending">{p.pendingRequestsCount} pending</Badge>
                        </dd>
                      </div>
                    )}
                    <div>
                      <dt className="sr-only">Last updated</dt>
                      <dd className="flex items-center gap-1 text-xs text-ink-3">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        {formatRelativeTime(p.updatedAt)}
                      </dd>
                    </div>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
          <div className="border-t border-divider bg-surface-2/30 px-5 py-3 sm:px-6">
            <ScopeLegend />
          </div>
        </>
      )}
    </section>
  );
}

function ProjectCompletion({ progress }: { progress?: DeliverableProgress }) {
  if (!progress || progress.percent === null) {
    return <span className="text-ink-3">No deliverables yet</span>;
  }
  const total = progress.open + progress.completed;
  return (
    <span className="flex items-center gap-2">
      <ListChecks aria-hidden="true" className="h-3.5 w-3.5 text-ink-3" />
      <span aria-hidden="true" className="h-1.5 w-24 overflow-hidden rounded-full bg-surface-2">
        <span className="block h-full rounded-full bg-chart-approved" style={{ width: `${progress.percent}%` }} />
      </span>
      <span className="tabular-nums">
        {progress.completed} of {total} deliverables done
      </span>
    </span>
  );
}
