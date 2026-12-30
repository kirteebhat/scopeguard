"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ChevronRight, GitPullRequestArrow, Search } from "lucide-react";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { FilterTabs } from "@/components/workspace/FilterTabs";
import { formatMinorToCurrency } from "@/lib/domain/money";
import type { ChangeRequestStatus } from "@/lib/domain/stateMachine";
import type { WorkspaceChangeRequest } from "@/lib/data/overview";

const STATUS: Record<ChangeRequestStatus, { label: string; badge: BadgeVariant }> = {
  draft: { label: "Draft", badge: "draft" },
  pending_approval: { label: "Pending", badge: "pending" },
  approved: { label: "Approved", badge: "approved" },
  rejected: { label: "Rejected", badge: "rejected" },
  withdrawn: { label: "Withdrawn", badge: "withdrawn" },
};

/** Fixed locale and UTC, so server and browser print the same text. */
const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

/** The latest thing that happened, as what happened and when, plus who decided it. */
function lastStep(request: WorkspaceChangeRequest): { what: string; who: string | null } {
  if (request.decidedAt) {
    const verb = request.status === "approved" ? "Approved" : "Rejected";
    return {
      what: `${verb} ${formatDate(request.decidedAt)}`,
      who: request.decidedBy ? `by ${request.decidedBy}` : null,
    };
  }
  if (request.status === "pending_approval" && request.publishedAt) {
    return { what: `Sent ${formatDate(request.publishedAt)}`, who: null };
  }
  return { what: `Updated ${formatDate(request.updatedAt)}`, who: null };
}

export function ChangeRequestsList({ requests }: { requests: WorkspaceChangeRequest[] }) {
  const searchParams = useSearchParams();
  const status = searchParams.get("status") ?? "all";
  const project = searchParams.get("project") ?? "all";
  const [search, setSearch] = useState(() => searchParams.get("search") ?? "");

  // Keeps the filters in the address without asking the server for the page again.
  const setParam = (key: string, value: string) => {
    const params = new URLSearchParams(window.location.search);
    if (!value || value === "all") params.delete(key);
    else params.set(key, value);
    const query = params.toString();
    window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
  };

  if (requests.length === 0) {
    return (
      <EmptyState
        icon={<GitPullRequestArrow aria-hidden="true" className="h-6 w-6" />}
        title="No change requests yet"
        description="When a client asks for more than was agreed, price it here and send it for approval."
      />
    );
  }

  const needle = search.trim().toLowerCase();
  const matching = requests.filter(
    (request) =>
      (project === "all" || request.projectId === project) &&
      (!needle ||
        [request.title, request.projectName, request.clientName].some((text) =>
          text.toLowerCase().includes(needle)
        ))
  );
  const visible = matching.filter((request) => status === "all" || request.status === status);
  const projects = [...new Map(requests.map((r) => [r.projectId, r.projectName]))].sort((a, b) =>
    a[1].localeCompare(b[1])
  );

  return (
    <div className="space-y-4">
      <FilterTabs
        label="Filter by status"
        value={status}
        onChange={(value) => setParam("status", value)}
        options={[
          { value: "all", label: "All", count: matching.length },
          ...Object.entries(STATUS).map(([value, meta]) => ({
            value,
            label: meta.label,
            count: matching.filter((request) => request.status === value).length,
          })),
        ]}
      />

      <div className="flex flex-col gap-2.5 sm:flex-row">
        <div className="relative flex-1">
          <Search aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-ink-3" />
          <Input
            type="search"
            name="search"
            autoComplete="off"
            placeholder="Search by request, project or client…"
            aria-label="Search change requests"
            className="pl-10"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setParam("search", e.target.value);
            }}
          />
        </div>
        <div className="sm:w-64">
          <Select aria-label="Filter by project" value={project} onChange={(e) => setParam("project", e.target.value)}>
            <option value="all">All projects</option>
            {projects.map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <p className="sr-only" role="status">
        {visible.length} of {requests.length} change requests shown
      </p>

      {visible.length === 0 ? (
        <EmptyState
          icon={<Search aria-hidden="true" className="h-6 w-6" />}
          title="No matching change requests"
          description="Nothing matches this search and filter."
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setSearch("");
                window.history.replaceState(null, "", window.location.pathname);
              }}
            >
              Clear Filters
            </Button>
          }
        />
      ) : (
        <ul className="panel divide-y divide-divider overflow-hidden">
          {visible.map((request) => (
            <li
              key={request.id}
              className="group relative grid gap-x-6 gap-y-3 p-4 transition-colors hover:bg-surface-2/40 sm:p-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)_9rem_auto] lg:items-center"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={STATUS[request.status].badge}>{STATUS[request.status].label}</Badge>
                  {request.versionNumber !== null && (
                    <span className="text-xs text-ink-3">Version {request.versionNumber}</span>
                  )}
                </div>
                <h2 className="mt-1.5 text-base font-bold tracking-tight">
                  {/* The stretched link makes the whole row open the request. */}
                  <Link href={`/changes/${request.id}`} className="break-words text-ink after:absolute after:inset-0 hover:text-brand-ink">
                    {request.title}
                  </Link>
                </h2>
                <p className="line-clamp-2 break-words text-sm text-ink-2">{request.description}</p>
              </div>

              <div className="min-w-0 text-sm">
                <p className="truncate font-semibold text-ink">{request.projectName}</p>
                <p className="truncate text-ink-2">{request.clientName}</p>
                {request.deliverableTitle && (
                  <p className="truncate text-xs text-ink-3">Affects {request.deliverableTitle}</p>
                )}
                {request.requestedBy && (
                  <p className="truncate text-xs text-ink-3">Raised by {request.requestedBy}</p>
                )}
              </div>

              <dl className="flex items-baseline justify-between gap-3 lg:block lg:text-right">
                <dt className="sr-only">Additional cost</dt>
                <dd className="text-base font-bold tabular-nums text-ink">
                  {formatMinorToCurrency(request.costMinor, request.currency)}
                </dd>
                <dt className="sr-only">Proposed deadline</dt>
                <dd className="text-xs tabular-nums text-ink-3">
                  {request.proposedDeadline ? `Due ${formatDate(request.proposedDeadline)}` : "No date change"}
                </dd>
              </dl>

              <div className="flex items-center justify-between gap-3 text-xs text-ink-3 lg:w-44 lg:justify-end lg:text-right">
                <span>
                  <span className="block">{lastStep(request).what}</span>
                  {lastStep(request).who && <span className="block">{lastStep(request).who}</span>}
                </span>
                <ChevronRight
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 text-faint transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-hover:text-brand"
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
