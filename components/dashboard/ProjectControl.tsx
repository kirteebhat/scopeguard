"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ChevronDown, Plus, Search } from "lucide-react";
import { ScopeLegend, ScopeLine } from "@/components/projects/ScopeLine";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import type { WorkspaceChangeRequest, WorkspaceDeliverable, WorkspaceProjectRef } from "@/lib/data/overview";
import type { ProjectStatus } from "@/lib/data/projects";
import { formatMinorToCurrency } from "@/lib/domain/money";
import type { DeliverableProgress } from "@/lib/domain/overview";
import { DURATION, EASE_OUT } from "@/lib/motion";
import { cn } from "@/lib/utils";

const LIMIT = 6;

const STATUS: Record<ProjectStatus, { label: string; badge: BadgeVariant; bar: string }> = {
  active: { label: "Active", badge: "success", bar: "bg-brand" },
  on_hold: { label: "On hold", badge: "warning", bar: "bg-warning" },
  completed: { label: "Completed", badge: "info", bar: "bg-ink-3" },
  archived: { label: "Archived", badge: "default", bar: "bg-line-strong" },
};
const ORDER = Object.keys(STATUS) as ProjectStatus[];

const REQUEST_STATUS: Record<WorkspaceChangeRequest["status"], { label: string; badge: BadgeVariant }> = {
  draft: { label: "Draft", badge: "draft" },
  pending_approval: { label: "With client", badge: "pending" },
  approved: { label: "Approved", badge: "approved" },
  rejected: { label: "Rejected", badge: "rejected" },
  withdrawn: { label: "Withdrawn", badge: "withdrawn" },
};

/** Fixed locale and UTC, so server and browser print the same text. */
const shortDate = (date: string) =>
  new Date(`${date.slice(0, 10)}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

interface ProjectControlProps {
  projects: WorkspaceProjectRef[];
  progress: Record<string, DeliverableProgress>;
  deliverables: WorkspaceDeliverable[];
  requests: WorkspaceChangeRequest[];
}

/** Every project side by side: what was agreed, what was added, how far along, and what is open. */
export function ProjectControl({ projects, progress, deliverables, requests }: ProjectControlProps) {
  const [filter, setFilter] = useState<ProjectStatus | "all">("all");
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState<string | null>(null);

  const counts = ORDER.map((status) => ({ status, count: projects.filter((p) => p.status === status).length }));
  const needle = search.trim().toLowerCase();
  // Active first, then the most recently changed.
  const matching = projects
    .filter((p) => filter === "all" || p.status === filter)
    .filter((p) => !needle || `${p.name} ${p.clientName}`.toLowerCase().includes(needle))
    .sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status) || b.updatedAt.localeCompare(a.updatedAt));
  const shown = matching.slice(0, LIMIT);

  return (
    <section aria-labelledby="projects-heading" className="panel overflow-hidden">
      <div className="p-5 pb-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="projects-heading" className="headline text-xl text-ink">
            Project progress
          </h2>
          <div className="relative w-full sm:w-64">
            <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-3" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search projects…"
              aria-label="Search projects by name or client"
              autoComplete="off"
              className="h-11 w-full rounded-lg border border-line bg-surface pl-9 pr-3 text-sm text-ink focus:border-brand"
            />
          </div>
        </div>

        {/* The spread across statuses, which is also the filter. */}
        <div aria-hidden="true" className="mt-4 flex h-1.5 gap-0.5 overflow-hidden rounded-full bg-surface-2">
          {counts.map(({ status, count }) =>
            count > 0 ? (
              <span
                key={status}
                className={cn("grow-x intro h-full transition-opacity duration-200", STATUS[status].bar, filter !== "all" && filter !== status && "opacity-25")}
                style={{ flex: `${count} 1 0%` }}
              />
            ) : null
          )}
        </div>
        <div role="group" aria-label="Filter projects by status" className="mt-3 flex flex-wrap gap-1.5">
          {[{ status: "all" as const, count: projects.length }, ...counts].map(({ status, count }) => (
            <button
              key={status}
              type="button"
              aria-pressed={filter === status}
              onClick={() => setFilter(status)}
              className={cn(
                "inline-flex min-h-9 items-center gap-2 rounded-lg border px-3 text-sm transition-colors",
                filter === status
                  ? "border-ink bg-ink text-canvas"
                  : "border-line text-ink-2 hover:border-line-strong hover:text-ink"
              )}
            >
              {status === "all" ? "All" : STATUS[status].label}
              <span className="font-semibold tabular-nums">{count}</span>
            </button>
          ))}
        </div>
      </div>

      <p role="status" className="sr-only">
        {matching.length} {matching.length === 1 ? "project" : "projects"} shown
      </p>

      {shown.length === 0 ? (
        <p className="border-t border-divider px-5 py-10 text-center text-sm text-ink-2 sm:px-6">
          No project matches. Clear the search or pick another status.
        </p>
      ) : (
        <ul className="divide-y divide-divider border-t border-divider">
          {shown.map((project, index) => {
            const done = progress[project.id];
            const total = done ? done.open + done.completed : 0;
            const expanded = open === project.id;
            const projectRequests = requests.filter((r) => r.projectId === project.id);
            const waiting = projectRequests.filter((r) => r.status === "pending_approval").length;
            const extended = project.revisedDeadline !== project.originalDeadline;
            return (
              <li key={project.id}>
                <div
                  className={cn(
                    "grid items-center gap-x-6 gap-y-3 px-5 py-4 transition-colors sm:px-6 sm:grid-cols-2 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1.4fr)_minmax(0,0.9fr)_minmax(0,0.9fr)_auto]",
                    expanded ? "bg-surface-2/50" : "hover:bg-surface-2/40"
                  )}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link href={`/projects/${project.id}`} className="break-words font-display text-base font-semibold text-ink hover:text-brand-ink">
                        {project.name}
                      </Link>
                      <Badge variant={STATUS[project.status].badge} showIcon={false}>
                        {STATUS[project.status].label}
                      </Badge>
                    </div>
                    <p className="truncate text-sm text-ink-3">{project.clientName}</p>
                  </div>

                  <div className="min-w-0">
                    <ScopeLine
                      baselineMinor={project.budgetMinor}
                      approvedMinor={project.approvedExtraMinor}
                      pendingMinor={project.pendingMinor}
                      currency={project.currency}
                      index={index}
                    />
                    <p className="mt-1.5 text-xs tabular-nums text-ink-3">
                      <span className="font-semibold text-ink">
                        {formatMinorToCurrency(project.budgetMinor + project.approvedExtraMinor, project.currency)}
                      </span>{" "}
                      agreed
                      {project.approvedExtraMinor > 0 &&
                        `, ${formatMinorToCurrency(project.approvedExtraMinor, project.currency)} of it added`}
                    </p>
                  </div>

                  <div className="min-w-0 text-xs text-ink-3">
                    {total === 0 ? (
                      "No deliverables yet"
                    ) : (
                      <>
                        <span aria-hidden="true" className="block h-1.5 overflow-hidden rounded-full bg-surface-2">
                          <span className="grow-x intro block h-full rounded-full bg-chart-approved" style={{ width: `${done.percent}%` }} />
                        </span>
                        <span className="mt-1.5 block tabular-nums">
                          {done.completed} of {total} deliverables done
                        </span>
                      </>
                    )}
                  </div>

                  <div className="text-xs text-ink-3">
                    <span className="block font-medium tabular-nums text-ink">Due {shortDate(project.revisedDeadline)}</span>
                    {extended ? (
                      <span className="text-warning-ink">Moved by approved changes</span>
                    ) : waiting > 0 ? (
                      <span>
                        {waiting} waiting on the client
                      </span>
                    ) : (
                      <span>Original deadline</span>
                    )}
                  </div>

                  <button
                    type="button"
                    aria-expanded={expanded}
                    aria-controls={`project-${project.id}`}
                    onClick={() => setOpen(expanded ? null : project.id)}
                    className="inline-flex min-h-10 items-center gap-1.5 justify-self-start rounded-lg border border-line px-3 text-sm font-medium text-ink-2 hover:border-line-strong hover:text-ink xl:justify-self-end"
                  >
                    Details
                    <span className="sr-only"> for {project.name}</span>
                    <ChevronDown aria-hidden="true" className={cn("h-4 w-4 transition-transform duration-200", expanded && "rotate-180")} />
                  </button>
                </div>

                <AnimatePresence initial={false}>
                  {expanded && (
                    <motion.div
                      id={`project-${project.id}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: DURATION.ui, ease: EASE_OUT }}
                      className="overflow-hidden bg-surface-2/50"
                    >
                      <ProjectDetail
                        project={project}
                        deliverables={deliverables.filter((d) => d.projectId === project.id)}
                        requests={projectRequests}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-divider px-5 py-3 sm:px-6">
        <ScopeLegend showPending />
        <Link href="/projects" className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-brand-ink hover:underline">
          {matching.length > LIMIT ? `All ${projects.length} projects` : "Open projects"}
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}

function ProjectDetail({
  project,
  deliverables,
  requests,
}: {
  project: WorkspaceProjectRef;
  deliverables: WorkspaceDeliverable[];
  requests: WorkspaceChangeRequest[];
}) {
  const unfinished = deliverables.filter((d) => d.status === "in_progress" || d.status === "pending");

  return (
    <div className="grid gap-6 px-5 pb-5 sm:px-6 md:grid-cols-2">
      <div className="min-w-0">
        <h3 className="text-xs font-semibold text-ink-3">Still to deliver</h3>
        {unfinished.length === 0 ? (
          <p className="mt-2 text-sm text-ink-2">Nothing open.</p>
        ) : (
          <ul className="mt-2 space-y-1.5">
            {unfinished.slice(0, 4).map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3 text-sm">
                <span className="truncate text-ink">{item.title}</span>
                <span className="shrink-0 text-xs text-ink-3">{item.status === "in_progress" ? "In progress" : "Not started"}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="min-w-0">
        <h3 className="text-xs font-semibold text-ink-3">Latest change requests</h3>
        {requests.length === 0 ? (
          <p className="mt-2 text-sm text-ink-2">None yet.</p>
        ) : (
          <ul className="mt-2 space-y-1.5">
            {requests.slice(0, 3).map((request) => (
              <li key={request.id} className="flex items-center justify-between gap-3 text-sm">
                <Link href={`/changes/${request.id}`} className="truncate text-ink hover:text-brand-ink hover:underline">
                  {request.title}
                </Link>
                <Badge variant={REQUEST_STATUS[request.status].badge} showIcon={false}>
                  {REQUEST_STATUS[request.status].label}
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="flex flex-wrap gap-2 md:col-span-2">
        <Link href={`/projects/${project.id}`} className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-ink px-4 text-sm font-semibold text-canvas">
          Open project
        </Link>
        <Link href={`/projects/${project.id}/changes`} className="inline-flex min-h-10 items-center rounded-lg border border-line px-4 text-sm font-semibold text-ink hover:border-line-strong">
          All changes
        </Link>
        <Link href={`/changes/new?projectId=${project.id}`} className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-line px-4 text-sm font-semibold text-ink hover:border-line-strong">
          <Plus aria-hidden="true" className="h-4 w-4" />
          New change
        </Link>
      </div>
    </div>
  );
}
