"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { type ProjectListItem, type ProjectStatus } from "@/lib/data/projects";
import { formatMinorToCurrency } from "@/lib/domain/money";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { ScopeLine, ScopeLegend } from "@/components/projects/ScopeLine";
import { Search, FolderKanban, Plus, ListChecks } from "lucide-react";
import type { DeliverableProgress } from "@/lib/domain/overview";

import { useSearchParams, useRouter, usePathname } from "next/navigation";

interface ProjectsClientListProps {
  initialProjects: ProjectListItem[];
  canCreate: boolean;
  progress?: Record<string, DeliverableProgress>;
}

type SortOption = "newest" | "deadline_asc" | "deadline_desc" | "name_asc" | "budget_desc";

export function ProjectsClientList({ initialProjects, canCreate, progress = {} }: ProjectsClientListProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const [search, setSearch] = useState(() => searchParams.get("search") || "");
  const [statusFilter, setStatusFilter] = useState<string>(
    () => searchParams.get("status") || "all"
  );
  const [sortBy, setSortBy] = useState<SortOption>(
    () => (searchParams.get("sort") as SortOption) || "newest"
  );

  const updateUrlParams = (newSearch: string, newStatus: string, newSort: string) => {
    const params = new URLSearchParams();
    if (newSearch.trim()) params.set("search", newSearch.trim());
    if (newStatus && newStatus !== "all") params.set("status", newStatus);
    if (newSort && newSort !== "newest") params.set("sort", newSort);
    const query = params.toString();
    router.replace(`${pathname}${query ? `?${query}` : ""}`, { scroll: false });
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
    updateUrlParams(value, statusFilter, sortBy);
  };

  const handleStatusChange = (value: string) => {
    setStatusFilter(value);
    updateUrlParams(search, value, sortBy);
  };

  const handleSortChange = (value: SortOption) => {
    setSortBy(value);
    updateUrlParams(search, statusFilter, value);
  };

  const handleClearFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setSortBy("newest");
    router.replace(pathname, { scroll: false });
  };

  const filteredProjects = useMemo(() => {
    return initialProjects
      .filter((p) => {
        const matchesSearch =
          p.name.toLowerCase().includes(search.toLowerCase().trim()) ||
          p.clientName.toLowerCase().includes(search.toLowerCase().trim());

        const matchesStatus = statusFilter === "all" || p.status === statusFilter;

        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => {
        switch (sortBy) {
          case "deadline_asc":
            return (a.revisedDeadline || a.originalDeadline).localeCompare(
              b.revisedDeadline || b.originalDeadline
            );
          case "deadline_desc":
            return (b.revisedDeadline || b.originalDeadline).localeCompare(
              a.revisedDeadline || a.originalDeadline
            );
          case "name_asc":
            return a.name.localeCompare(b.name);
          case "budget_desc":
            return b.revisedBudgetMinor - a.revisedBudgetMinor;
          case "newest":
          default:
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
      });
  }, [initialProjects, search, statusFilter, sortBy]);

  const getStatusBadge = (status: ProjectStatus) => {
    switch (status) {
      case "active":
        return <Badge variant="success">Active</Badge>;
      case "completed":
        return <Badge variant="info">Completed</Badge>;
      case "on_hold":
        return <Badge variant="warning">On Hold</Badge>;
      case "archived":
        return <Badge variant="default">Archived</Badge>;
      default:
        return <Badge variant="default">{status}</Badge>;
    }
  };

  if (initialProjects.length === 0) {
    return (
      <EmptyState
        icon={<FolderKanban aria-hidden="true" className="h-6 w-6" />}
        title="No projects yet"
        description="Create your first client contract baseline with budget, currency, and deliverable targets."
        action={
          canCreate ? (
            <ButtonLink href="/projects/new" leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}>
              Create Project
            </ButtonLink>
          ) : undefined
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Search, Filter, Sort Toolbar */}
      <div className="flex flex-col gap-2.5 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-ink-3" />
          <Input
            type="search"
            name="search"
            autoComplete="off"
            placeholder="Search projects or clients…"
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="pl-10"
            id="projectSearchInput"
            aria-label="Search projects or clients"
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5 md:flex">
          <div className="md:w-44">
            <Select
              value={statusFilter}
              onChange={(e) => handleStatusChange(e.target.value)}
              id="projectStatusFilter"
              aria-label="Filter projects by status"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="on_hold">On Hold</option>
              <option value="completed">Completed</option>
              <option value="archived">Archived</option>
            </Select>
          </div>
          <div className="md:w-52">
            <Select
              value={sortBy}
              onChange={(e) => handleSortChange(e.target.value as SortOption)}
              id="projectSortBy"
              aria-label="Sort projects"
            >
              <option value="newest">Newest First</option>
              <option value="deadline_asc">Deadline (Earliest)</option>
              <option value="deadline_desc">Deadline (Latest)</option>
              <option value="name_asc">Name (A-Z)</option>
              <option value="budget_desc">Budget (Highest)</option>
            </Select>
          </div>
        </div>
      </div>

      {/* Zero matches state */}
      {filteredProjects.length === 0 ? (
        <EmptyState
          icon={<Search aria-hidden="true" className="h-6 w-6" />}
          title="No matching projects"
          description="No projects match your current search query or status filter."
          action={
            <Button variant="secondary" onClick={handleClearFilters}>
              Clear Filters
            </Button>
          }
        />
      ) : (
        <ul className="grid gap-4 xl:grid-cols-2">
          {filteredProjects.map((project, index) => {
            const hasApprovedExtra = project.approvedExtraMinor > 0;
            const hasExtendedDeadline = project.deltaDays > 0;
            const hasPending = project.pendingRequestsCount > 0;

            return (
              <li
                key={project.id}
                className="panel enter group relative flex min-w-0 flex-col gap-4 p-5 transition-[transform,box-shadow,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:border-line-strong/70 hover:shadow-lift sm:p-6"
                style={{ "--i": Math.min(index, 5) } as React.CSSProperties}
              >
                {/* Identity */}
                <div className="min-w-0 space-y-1.5">
                  <h2 className="text-lg font-bold tracking-tight">
                    {/* The stretched link makes the whole row open the project. */}
                    <Link
                      href={`/projects/${project.id}`}
                      className="break-words text-ink after:absolute after:inset-0 hover:text-brand-ink"
                    >
                      {project.name}
                    </Link>
                  </h2>
                  <p className="text-sm text-ink-2">
                    Client: <span className="font-medium text-ink">{project.clientName}</span>
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    {getStatusBadge(project.status)}
                    {hasPending && (
                      <Badge variant="pending">
                        {project.pendingRequestsCount} Pending Proposal
                        {project.pendingRequestsCount > 1 ? "s" : ""}
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Scope and schedule */}
                <div className="min-w-0 flex-1 space-y-3">
                  <ScopeLine
                    baselineMinor={project.budgetMinor}
                    approvedMinor={project.approvedExtraMinor}
                    pendingMinor={project.pendingExtraMinor}
                    currency={project.currency}
                    index={index}
                  />
                  <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm sm:grid-cols-3">
                    <div>
                      <dt className="text-xs text-ink-3">Original Budget</dt>
                      <dd className="font-semibold tabular-nums text-ink">
                        {formatMinorToCurrency(project.budgetMinor, project.currency)}
                      </dd>
                      {hasApprovedExtra && (
                        <dd className="text-xs font-medium tabular-nums text-accent-ink">
                          +{formatMinorToCurrency(project.approvedExtraMinor, project.currency)}
                        </dd>
                      )}
                    </div>
                    <div>
                      <dt className="text-xs text-ink-3">Revised Total</dt>
                      <dd className="font-bold tabular-nums text-ink">
                        {formatMinorToCurrency(project.revisedBudgetMinor, project.currency)}
                      </dd>
                      <dd className="text-xs text-ink-3">
                        {hasApprovedExtra ? "Includes approved changes" : "Baseline"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-ink-3">Deadline</dt>
                      <dd className="font-semibold tabular-nums text-ink">
                        {project.revisedDeadline || project.originalDeadline}
                        {hasExtendedDeadline && (
                          <span className="ml-1.5 text-xs font-semibold text-warning-ink">
                            +{project.deltaDays}d
                          </span>
                        )}
                      </dd>
                      <dd className="text-xs text-ink-3">
                        {hasExtendedDeadline ? `Orig: ${project.originalDeadline}` : "On Track"}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-divider pt-3 text-xs text-ink-2">
                  <Completion progress={progress[project.id]} />
                  {/* Sits above the stretched card link. */}
                  <span className="relative z-10 flex items-center gap-1">
                    <Link
                      href={`/projects/${project.id}/changes`}
                      aria-label={`Change requests for ${project.name}`}
                      className="rounded-md px-2 py-2 font-semibold text-brand-ink hover:bg-brand-soft"
                    >
                      Changes
                    </Link>
                    {canCreate && (
                      <Link
                        href={`/projects/${project.id}/settings`}
                        aria-label={`Settings of ${project.name}`}
                        className="rounded-md px-2 py-2 font-semibold text-brand-ink hover:bg-brand-soft"
                      >
                        Settings
                      </Link>
                    )}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {filteredProjects.length > 0 && <ScopeLegend showPending />}
    </div>
  );
}

function Completion({ progress }: { progress?: DeliverableProgress }) {
  if (!progress || progress.percent === null) {
    return <span className="text-ink-3">No deliverables yet</span>;
  }
  return (
    <span className="flex items-center gap-2">
      <ListChecks aria-hidden="true" className="h-3.5 w-3.5 text-ink-3" />
      <span aria-hidden="true" className="h-1.5 w-24 overflow-hidden rounded-full bg-surface-2">
        <span className="block h-full rounded-full bg-chart-approved" style={{ width: `${progress.percent}%` }} />
      </span>
      <span className="tabular-nums">
        {progress.completed} of {progress.open + progress.completed} deliverables done
      </span>
    </span>
  );
}
