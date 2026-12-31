"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ListChecks, Search } from "lucide-react";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { FilterTabs } from "@/components/workspace/FilterTabs";
import type { DeliverableState } from "@/lib/domain/overview";
import type { WorkspaceDeliverable } from "@/lib/data/overview";

// Same labels as the deliverables manager in project settings.
const STATUS: Record<DeliverableState, { label: string; badge: BadgeVariant }> = {
  pending: { label: "Pending", badge: "warning" },
  in_progress: { label: "In Progress", badge: "info" },
  completed: { label: "Completed", badge: "success" },
  cancelled: { label: "Cancelled", badge: "default" },
};

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

export function DeliverablesList({
  deliverables,
  canManage,
}: {
  deliverables: WorkspaceDeliverable[];
  canManage: boolean;
}) {
  const searchParams = useSearchParams();
  const status = searchParams.get("status") ?? "all";
  const project = searchParams.get("project") ?? "all";
  const [search, setSearch] = useState(() => searchParams.get("search") ?? "");

  const setParam = (key: string, value: string) => {
    const params = new URLSearchParams(window.location.search);
    if (!value || value === "all") params.delete(key);
    else params.set(key, value);
    const query = params.toString();
    window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
  };

  if (deliverables.length === 0) {
    return (
      <EmptyState
        icon={<ListChecks aria-hidden="true" className="h-6 w-6" />}
        title="No deliverables yet"
        description="Deliverables are the agreed outputs of a project. Add them from the project's settings."
        action={
          <ButtonLink href="/projects" variant="secondary">
            Choose a project
          </ButtonLink>
        }
      />
    );
  }

  const needle = search.trim().toLowerCase();
  const matching = deliverables.filter(
    (item) =>
      (project === "all" || item.projectId === project) &&
      (!needle ||
        [item.title, item.description ?? "", item.projectName, item.clientName].some((text) =>
          text.toLowerCase().includes(needle)
        ))
  );
  const visible = matching.filter((item) => status === "all" || item.status === status);
  const projects = [...new Map(deliverables.map((d) => [d.projectId, d.projectName]))].sort((a, b) =>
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
            count: matching.filter((item) => item.status === value).length,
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
            placeholder="Search by deliverable, project or client…"
            aria-label="Search deliverables"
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
        {visible.length} of {deliverables.length} deliverables shown
      </p>

      {visible.length === 0 ? (
        <EmptyState
          icon={<Search aria-hidden="true" className="h-6 w-6" />}
          title="No matching deliverables"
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
          {visible.map((item) => (
            <li
              key={item.id}
              className="grid gap-x-6 gap-y-2 p-4 transition-colors hover:bg-surface-2/40 sm:p-5 md:grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)_10rem_auto] md:items-center"
            >
              <div className="min-w-0">
                <h2 className="break-words text-base font-bold tracking-tight text-ink">{item.title}</h2>
                {item.description && (
                  <p className="line-clamp-2 break-words text-sm text-ink-2">{item.description}</p>
                )}
              </div>
              <div className="min-w-0 text-sm">
                <Link href={`/projects/${item.projectId}`} className="block truncate rounded font-semibold text-ink hover:text-brand-ink hover:underline">
                  {item.projectName}
                </Link>
                <p className="truncate text-ink-2">{item.clientName}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2 md:block">
                <Badge variant={STATUS[item.status].badge}>{STATUS[item.status].label}</Badge>
                <p className="text-xs text-ink-3 md:mt-1">Updated {formatDate(item.updatedAt)}</p>
              </div>
              <ButtonLink
                href={canManage ? `/projects/${item.projectId}/settings` : `/projects/${item.projectId}`}
                variant="outline"
                size="sm"
                className="justify-self-start md:justify-self-end"
                aria-label={`${canManage ? "Manage" : "View"} deliverables of ${item.projectName}`}
              >
                {canManage ? "Manage" : "View project"}
              </ButtonLink>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
