"use client";

import React, { useRef } from "react";
import { FileEdit, Plus } from "lucide-react";
import { ScopeLegend, ScopeLine } from "@/components/projects/ScopeLine";
import { ButtonLink } from "@/components/ui/ButtonLink";
import type { CurrencyApprovedCharge } from "@/lib/data/dashboard";
import { formatMinorToCurrency } from "@/lib/domain/money";
import type { CurrencyScope } from "@/lib/domain/overview";
import { usePointerVars } from "@/lib/use-pointer-vars";
import { cn } from "@/lib/utils";

interface WorkspaceOverviewProps {
  workspaceName: string;
  firstName: string | null;
  dateLabel: string;
  /** Plain statements about the workspace, each backed by a record. */
  summary: string[];
  hasProjects: boolean;
  canCreateProject: boolean;
  scope: CurrencyScope[];
  charges: CurrencyApprovedCharge[];
}

/** Columns for one, two, three, and four or more currencies. */
const COLUMNS = [
  "",
  "",
  "grid-cols-1 min-[360px]:grid-cols-2",
  "grid-cols-1 min-[360px]:grid-cols-2 md:grid-cols-3",
  "grid-cols-1 min-[360px]:grid-cols-2 xl:grid-cols-4",
];

/** Where the workspace stands: what is going on, what to do, and what has been added to contracts. */
export function WorkspaceOverview({
  workspaceName,
  firstName,
  dateLabel,
  summary,
  hasProjects,
  canCreateProject,
  scope,
  charges,
}: WorkspaceOverviewProps) {
  const ref = useRef<HTMLElement>(null);
  usePointerVars(ref);

  return (
    <section
      ref={ref}
      aria-labelledby="overview-heading"
      className="stage on-stage enter intro rounded-3xl border border-line [--mx:22%] [--my:18%]"
    >
      <div aria-hidden="true" className="beam" />
      <div className="relative space-y-6 p-5 sm:p-7 lg:p-8">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between xl:gap-8">
          <div className="min-w-0">
            <p className="text-sm text-ink-3">
              {firstName ? `Welcome back, ${firstName}. ` : ""}
              {dateLabel}
            </p>
            <h1 id="overview-heading" className="headline mt-2 break-words text-3xl text-ink sm:text-[2.6rem]">
              <span className="sr-only">Dashboard: </span>
              {workspaceName}
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink-2 sm:text-lg">{summary.join(" ")}</p>
          </div>

          <div className="flex shrink-0 flex-wrap gap-2.5">
            {hasProjects && (
              <ButtonLink href="/changes/new" leftIcon={<FileEdit className="h-4 w-4" aria-hidden="true" />}>
                New Change Request
              </ButtonLink>
            )}
            {/* An empty workspace has its own call to create the first project, just below. */}
            {hasProjects && canCreateProject && (
              <ButtonLink href="/projects/new" variant="outline" leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}>
                New Project
              </ButtonLink>
            )}
          </div>
        </div>

        {hasProjects && (
          <div className="rounded-2xl border border-line bg-surface/85 p-4 sm:p-5">
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
              <div>
                <h2 className="text-sm font-semibold text-ink">Approved Additional Scope Charges</h2>
                <p className="mt-0.5 text-xs text-ink-3">From accepted change requests only.</p>
              </div>
              <ScopeLegend showPending />
            </div>

            <ul className={cn("mt-5 grid gap-x-4 gap-y-5 sm:gap-x-7", COLUMNS[Math.min(scope.length, 4)])}>
              {scope.map((row) => {
                const charge = charges.find((item) => item.currency === row.currency);
                const approved = charge?.totalMinor ?? row.approvedMinor;
                return (
                  <li key={row.currency} className="min-w-0">
                    <p>
                      <span
                        className={cn(
                          "block break-words font-display font-semibold tabular-nums text-ink",
                          scope.length > 1 ? "text-xl sm:text-3xl" : "text-3xl sm:text-4xl"
                        )}
                      >
                        {formatMinorToCurrency(approved, row.currency)}
                      </span>
                      <span className="text-xs text-ink-3">
                        {row.currency}
                        {charge
                          ? `, ${charge.approvedCount} approved ${charge.approvedCount === 1 ? "change" : "changes"}`
                          : ", nothing approved yet"}
                      </span>
                    </p>
                    <ScopeLine
                      baselineMinor={row.baselineMinor}
                      approvedMinor={approved}
                      pendingMinor={row.pendingMinor}
                      currency={row.currency}
                      className="mt-2"
                    />
                    <p className="mt-2 flex flex-wrap justify-between gap-x-4 gap-y-1 text-xs text-ink-2">
                      <span className="tabular-nums">
                        {formatMinorToCurrency(row.baselineMinor, row.currency)} agreed, {row.projects}{" "}
                        {row.projects === 1 ? "project" : "projects"}
                      </span>
                      {row.pendingMinor > 0 && (
                        <span className="font-semibold tabular-nums text-warning-ink">
                          {formatMinorToCurrency(row.pendingMinor, row.currency)} waiting
                        </span>
                      )}
                    </p>
                  </li>
                );
              })}
            </ul>

            {scope.length > 1 && (
              <p className="mt-4 border-t border-divider pt-3 text-xs text-ink-3">
                Currencies are never added together.
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
