"use client";

import React, { useState, useMemo } from "react";
import type { ChangeRequestItem } from "@/lib/data/change-requests";
import type { ProjectDetail } from "@/lib/data/projects";
import type { ChangeRequestStatus } from "@/lib/domain/stateMachine";
import { formatMinorToCurrency } from "@/lib/domain/money";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  FileText,
  Plus,
  Search,
  Filter,
  Layers,
  ArrowRight,
} from "lucide-react";

import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { ButtonLink } from "@/components/ui/ButtonLink";

interface ProjectChangesClientListProps {
  project: ProjectDetail;
  initialChanges: ChangeRequestItem[];
  canCreate: boolean;
}

export function ProjectChangesClientList({
  project,
  initialChanges,
  canCreate,
}: ProjectChangesClientListProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const [search, setSearch] = useState(() => searchParams.get("search") || "");
  const [statusFilter, setStatusFilter] = useState<string>(
    () => searchParams.get("status") || "all"
  );

  const updateUrlParams = (newSearch: string, newStatus: string) => {
    const params = new URLSearchParams();
    if (newSearch.trim()) params.set("search", newSearch.trim());
    if (newStatus && newStatus !== "all") params.set("status", newStatus);
    const query = params.toString();
    router.replace(`${pathname}${query ? `?${query}` : ""}`, { scroll: false });
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
    updateUrlParams(value, statusFilter);
  };

  const handleStatusChange = (value: string) => {
    setStatusFilter(value);
    updateUrlParams(search, value);
  };

  const handleClearFilters = () => {
    setSearch("");
    setStatusFilter("all");
    router.replace(pathname, { scroll: false });
  };

  // Summary Metrics
  const metrics = useMemo(() => {
    let pendingCount = 0;
    let approvedMinor = 0;

    for (const cr of initialChanges) {
      if (cr.status === "pending_approval") {
        pendingCount++;
      } else if (cr.status === "approved") {
        approvedMinor += cr.costMinor;
      }
    }

    return {
      totalCount: initialChanges.length,
      pendingCount,
      approvedMinor,
    };
  }, [initialChanges]);

  // Filtered List
  const filteredChanges = useMemo(() => {
    return initialChanges.filter((cr) => {
      // Status filter
      if (statusFilter !== "all" && cr.status !== statusFilter) {
        return false;
      }

      // Search filter
      if (search.trim() !== "") {
        const query = search.toLowerCase();
        const matchesTitle = cr.title.toLowerCase().includes(query);
        const matchesDesc = cr.description.toLowerCase().includes(query);
        const matchesDeliv = cr.deliverableTitle?.toLowerCase().includes(query);
        if (!matchesTitle && !matchesDesc && !matchesDeliv) {
          return false;
        }
      }

      return true;
    });
  }, [initialChanges, search, statusFilter]);

  const getStatusBadge = (status: ChangeRequestStatus) => {
    switch (status) {
      case "draft":
        return <Badge variant="draft">Draft</Badge>;
      case "pending_approval":
        return <Badge variant="pending">Pending Approval</Badge>;
      case "approved":
        return <Badge variant="approved">Approved</Badge>;
      case "rejected":
        return <Badge variant="rejected">Rejected</Badge>;
      case "withdrawn":
        return <Badge variant="default">Withdrawn</Badge>;
      default:
        return <Badge variant="default">{status}</Badge>;
    }
  };

  if (initialChanges.length === 0) {
    return (
      <Card>
        <CardContent className="pt-8 pb-8">
          <EmptyState
            icon={<FileText aria-hidden="true" className="w-10 h-10 text-ink-3" />}
            title="No change requests yet"
            description="Create your first client change proposal to negotiate and protect scope modifications."
            action={
              canCreate ? (
                <ButtonLink
                  href={`/changes/new?projectId=${project.id}`}
                  variant="primary"
                  leftIcon={<Plus aria-hidden="true" className="w-4 h-4" />}
                  id="createFirstChangeRequestButton"
                >
                  New Change Request
                </ButtonLink>
              ) : undefined
            }
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary figures, as one band */}
      <dl className="panel grid grid-cols-1 divide-y divide-divider sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {[
          { label: "Total Change Proposals", value: metrics.totalCount, note: "Recorded scope events", tone: "text-ink" },
          { label: "Pending Client Approval", value: metrics.pendingCount, note: "Active links awaiting sign-off", tone: "text-warning-ink" },
          {
            label: "Approved Additional Scope",
            value: formatMinorToCurrency(metrics.approvedMinor, project.currency),
            note: "Added to the project total",
            tone: "text-success-ink",
          },
        ].map((figure) => (
          <div key={figure.label} className="p-5">
            <dt className="text-sm font-medium text-ink-2">{figure.label}</dt>
            <dd className={`mt-1 break-words font-display text-3xl font-extrabold tabular-nums ${figure.tone}`}>
              {figure.value}
            </dd>
            <dd className="mt-1 text-xs text-ink-3">{figure.note}</dd>
          </div>
        ))}
      </dl>

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 panel p-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-ink-3" aria-hidden="true" />
          <Input
            type="text"
            placeholder="Search by title, deliverable, or scope…"
            name="search"
            autoComplete="off"
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="pl-9"
            id="changeSearchInput"
            aria-label="Search proposals by title or deliverable"
          />
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 min-w-[180px] flex-1">
            <Filter className="h-4 w-4 shrink-0 text-ink-3" aria-hidden="true" />
            <Select
              value={statusFilter}
              onChange={(e) => handleStatusChange(e.target.value)}
              className="py-1"
              id="changeStatusFilter"
              aria-label="Filter proposals by status"
            >
              <option value="all">All Statuses</option>
              <option value="draft">Draft</option>
              <option value="pending_approval">Pending Approval</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="withdrawn">Withdrawn</option>
            </Select>
          </div>
        </div>
      </div>

      {/* Filtered Content or Zero Matches */}
      {filteredChanges.length === 0 ? (
        <Card>
          <CardContent className="pt-8 pb-8">
            <EmptyState
              icon={<Search aria-hidden="true" className="w-8 h-8 text-ink-3" />}
              title="No matching change requests"
              description="No proposals match your current search query or status filter."
              action={
                <Button
                  variant="secondary"
                  onClick={handleClearFilters}
                  id="resetChangeFilterButton"
                >
                  Clear Filters
                </Button>
              }
            />
          </CardContent>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          {/* Desktop Table View (Hidden on mobile) */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line/80 bg-surface-2/40 text-ink-2 font-medium">
                  <th className="py-3 px-4">Proposal</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Pricing</th>
                  <th className="py-3 px-4">Additional Cost</th>
                  <th className="py-3 px-4">Target Date</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-divider">
                {filteredChanges.map((cr) => (
                  <tr key={cr.id} className="hover:bg-surface-2/40 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-ink flex items-center gap-2">
                        <span>{cr.title}</span>
                        {cr.currentVersion && (
                          <span className="text-xs font-mono px-1.5 py-0.5 rounded bg-surface-2 text-ink-2">
                            v{cr.currentVersion}
                          </span>
                        )}
                      </div>
                      {cr.deliverableTitle && (
                        <div className="text-xs text-ink-2 flex items-center gap-1 mt-0.5">
                          <Layers aria-hidden="true" className="w-3 h-3 text-brand" />
                          <span>{cr.deliverableTitle}</span>
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4">{getStatusBadge(cr.status)}</td>
                    <td className="py-3.5 px-4 text-ink-2 capitalize">
                      {cr.pricingMethod === "hourly"
                        ? `${cr.estimatedHours || 0} hrs @ ${
                            cr.hourlyRateMinor
                              ? formatMinorToCurrency(cr.hourlyRateMinor, project.currency)
                              : "—"
                          }`
                        : "Fixed Fee"}
                    </td>
                    <td className="py-3.5 px-4 font-bold tabular-nums text-ink">
                      {formatMinorToCurrency(cr.costMinor, project.currency)}
                    </td>
                    <td className="py-3.5 px-4 text-ink-2">
                      {cr.proposedDeadline || "No deadline shift"}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <ButtonLink
                        href={`/changes/${cr.id}`}
                        variant="ghost"
                        size="sm"
                        rightIcon={<ArrowRight aria-hidden="true" className="w-3.5 h-3.5" />}
                      >
                        {cr.status === "draft" ? "Edit Draft" : "View Details"}
                      </ButtonLink>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card View (Collapsed on mobile, no horizontal overflow) */}
          <div className="block divide-y divide-divider md:hidden">
            {filteredChanges.map((cr) => (
              <div key={cr.id} className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-bold text-ink text-sm">{cr.title}</span>
                      {cr.currentVersion && (
                        <span className="text-xs font-mono px-1.5 py-0.5 rounded bg-surface-2 text-ink-2">
                          v{cr.currentVersion}
                        </span>
                      )}
                    </div>
                    {cr.deliverableTitle && (
                      <div className="text-xs text-ink-2 flex items-center gap-1 mt-0.5">
                        <Layers aria-hidden="true" className="w-3 h-3 text-brand" />
                        <span>{cr.deliverableTitle}</span>
                      </div>
                    )}
                  </div>
                  <div className="shrink-0">{getStatusBadge(cr.status)}</div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs bg-surface-2/60 p-2.5 rounded-xl">
                  <div>
                    <span className="text-xs text-ink-2 block">Pricing Method</span>
                    <span className="font-medium text-ink capitalize">
                      {cr.pricingMethod === "hourly"
                        ? `${cr.estimatedHours || 0} hrs`
                        : "Fixed Fee"}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-ink-2 block">Additional Cost</span>
                    <span className="font-bold text-ink">
                      {formatMinorToCurrency(cr.costMinor, project.currency)}
                    </span>
                  </div>
                  <div className="col-span-2 pt-1 border-t border-line/60">
                    <span className="text-xs text-ink-2 block">Proposed Deadline</span>
                    <span className="font-medium text-ink">
                      {cr.proposedDeadline || "No deadline shift"}
                    </span>
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <ButtonLink
                    href={`/changes/${cr.id}`}
                    variant="secondary"
                    size="sm"
                    rightIcon={<ArrowRight aria-hidden="true" className="w-3.5 h-3.5" />}
                    className="w-full justify-center"
                  >
                    {cr.status === "draft" ? "Edit Draft" : "View Proposal Details"}
                  </ButtonLink>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
