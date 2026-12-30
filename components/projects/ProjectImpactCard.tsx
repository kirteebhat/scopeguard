import React from "react";
import { ArrowRight, Calendar, CheckCircle2, Clock } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";
import { formatMinorToCurrency } from "@/lib/domain/money";
import type { ProjectDetail } from "@/lib/data/projects";
import { ScopeLine } from "./ScopeLine";

interface ProjectImpactCardProps {
  project: ProjectDetail;
}

export function ProjectImpactCard({ project }: ProjectImpactCardProps) {
  const rollup = project.financialRollup;
  const currency = project.currency;
  const hasApprovedExtra = project.approvedExtraMinor > 0;
  const hasPending = project.pendingExtraMinor > 0;
  const hasExtendedDeadline = project.deltaDays > 0;

  // Share of the revised total, for the legend under the scope line.
  const totalMinor = project.revisedBudgetMinor || project.budgetMinor || 1;
  const originalRatio = Math.min(100, Math.max(0, Math.round((project.budgetMinor / totalMinor) * 100)));
  const approvedRatio = hasApprovedExtra ? 100 - originalRatio : 0;

  const pillars = [
    {
      label: "Original contract value",
      value: formatMinorToCurrency(project.budgetMinor, currency),
      detail: "Baseline statement of work",
      swatch: "bg-chart-baseline",
      muted: false,
    },
    {
      label: "Approved changes",
      value: `+${formatMinorToCurrency(project.approvedExtraMinor, currency)}`,
      detail: `${rollup.approvedVersionsCount} approved snapshot${rollup.approvedVersionsCount === 1 ? "" : "s"}`,
      swatch: "bg-chart-approved",
      muted: !hasApprovedExtra,
    },
    {
      label: "Estimates (pending)",
      value: hasPending ? `+${formatMinorToCurrency(project.pendingExtraMinor, currency)}` : "—",
      detail:
        project.pendingRequestsCount === 0
          ? "No pending proposals awaiting sign-off"
          : `${project.pendingRequestsCount} pending proposal awaiting client`,
      swatch: "scope-pending",
      muted: !hasPending,
    },
  ];

  return (
    <section aria-labelledby="scope-impact-heading" className="panel enter overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 p-5 pb-0 sm:p-7 sm:pb-0">
        <h2 id="scope-impact-heading" className="text-xl font-bold tracking-tight text-ink">
          Project Baseline & Scope Impact
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="approved">
            {rollup.approvedVersionsCount} Approved Change
            {rollup.approvedVersionsCount === 1 ? "" : "s"}
          </Badge>
          {project.pendingRequestsCount > 0 && (
            <Badge variant="pending">
              {project.pendingRequestsCount} Pending Estimate
              {project.pendingRequestsCount === 1 ? "" : "s"}
            </Badge>
          )}
        </div>
      </div>

      <div className="p-5 sm:p-7">
        <p className="text-sm text-ink-2">Revised Estimated Total</p>
        <p className="mt-1 font-display text-4xl font-extrabold leading-none tracking-[-0.035em] tabular-nums text-ink sm:text-6xl">
          {formatMinorToCurrency(project.revisedBudgetMinor, currency)}
        </p>
        <p className="mt-2 text-xs text-ink-3">Contract baseline + all approved changes</p>

        <ScopeLine
          baselineMinor={project.budgetMinor}
          approvedMinor={project.approvedExtraMinor}
          pendingMinor={project.pendingExtraMinor}
          currency={currency}
          size="lg"
          className="mt-6"
        />
        <p className="mt-2 flex flex-wrap gap-x-4 text-xs text-ink-2">
          <span>Original Contract Value: {originalRatio}% of revised total</span>
          {hasApprovedExtra && <span>Approved additions: {approvedRatio}% of revised total</span>}
        </p>

        <dl className="mt-6 grid gap-px overflow-hidden rounded-xl bg-line sm:grid-cols-3">
          {pillars.map((pillar) => (
            <div key={pillar.label} className="bg-surface-2/60 p-4 [background-color:rgb(var(--surface))]">
              <dt className="flex items-center gap-2 text-sm text-ink-2">
                <span aria-hidden="true" className={cn("h-2 w-4 shrink-0 rounded-full", pillar.swatch)} />
                {pillar.label}
              </dt>
              <dd
                className={cn(
                  "mt-1.5 font-display text-2xl font-bold tracking-[-0.02em] tabular-nums",
                  pillar.muted ? "text-ink-3" : "text-ink"
                )}
              >
                {pillar.value}
              </dd>
              <dd className="mt-0.5 text-xs text-ink-3">{pillar.detail}</dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Schedule impact */}
      <div className="flex flex-col gap-3 border-t border-divider bg-surface-2/40 px-5 py-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-7">
        <div className="flex items-center gap-2 text-sm font-semibold text-ink">
          <Calendar className="h-4 w-4 text-brand" aria-hidden="true" />
          Project Delivery Schedule
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          <span className="text-ink-2">
            Original <span className="font-semibold tabular-nums text-ink">{project.originalDeadline}</span>
          </span>
          <ArrowRight className="h-4 w-4 shrink-0 text-faint" aria-hidden="true" />
          <span className="text-ink-2">
            Revised{" "}
            <span className="font-semibold tabular-nums text-ink">
              {project.revisedDeadline || project.originalDeadline}
            </span>
          </span>
          {hasExtendedDeadline && <Badge variant="warning" showIcon={false}>+{project.deltaDays}d</Badge>}
        </div>
        <p className="flex w-full items-center gap-1.5 text-xs text-ink-2">
          {hasExtendedDeadline ? (
            <Clock className="h-3.5 w-3.5 text-warning" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="h-3.5 w-3.5 text-success" aria-hidden="true" />
          )}
          {hasExtendedDeadline
            ? `Extended by ${project.deltaDays} days via approved change requests.`
            : "On schedule for original contractual deadline."}
        </p>
      </div>
    </section>
  );
}
