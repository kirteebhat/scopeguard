import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CountUp } from "@/components/motion/CountUp";
import type { DashboardMetrics } from "@/lib/data/dashboard";
import type { DeliverableProgress, MonthBucket } from "@/lib/domain/overview";
import { cn } from "@/lib/utils";

interface MetricLedgerProps {
  metrics: DashboardMetrics;
  deliverables: DeliverableProgress;
  /** Oldest first; the last entry is the current month. */
  months: MonthBucket[];
  /** Days the oldest pending proposal has been with a client; null when none is pending. */
  longestWaitingDays: number | null;
}

const days = (count: number) => `${count} ${count === 1 ? "day" : "days"}`;

/** The workspace's figures, ruled like a ledger. Each one opens the records it counts. */
export function MetricLedger({ metrics, deliverables, months, longestWaitingDays }: MetricLedgerProps) {
  const thisMonth = months[months.length - 1];
  const figures = [
    {
      label: "Active Projects",
      value: metrics.activeProjectsCount,
      detail: `of ${metrics.totalProjectsCount} ${metrics.totalProjectsCount === 1 ? "project" : "projects"} in total`,
      href: "/projects?status=active",
    },
    {
      label: "Pending Approvals",
      value: metrics.pendingApprovalsCount,
      detail:
        longestWaitingDays === null
          ? "Nothing waiting on a client"
          : longestWaitingDays === 0
            ? "Sent today"
            : `Oldest sent ${days(longestWaitingDays)} ago`,
      href: "/change-requests?status=pending_approval",
      waiting: metrics.pendingApprovalsCount > 0,
    },
    {
      label: "Open Deliverables",
      value: deliverables.open,
      detail:
        deliverables.percent === null ? "No deliverables yet" : `${deliverables.percent}% of deliverables complete`,
      href: "/deliverables",
    },
    {
      label: "Approved Changes",
      value: metrics.approvedChangesCount,
      detail: `${thisMonth.approved} approved this month`,
      href: "/change-requests?status=approved",
      history: months.map((month) => month.approved),
      stroke: "text-chart-approved",
    },
    {
      label: "Rejected Changes",
      value: metrics.rejectedChangesCount,
      detail: `${thisMonth.declined} declined this month`,
      href: "/change-requests?status=rejected",
      history: months.map((month) => month.declined),
      stroke: "text-chart-declined",
    },
  ];

  return (
    <ul
      aria-label="Workspace figures"
      className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-6 xl:grid-cols-5"
    >
      {figures.map((figure, index) => (
        <li
          key={figure.label}
          className={cn(
            "enter intro bg-surface xl:col-span-1",
            index < 3 ? "md:col-span-2" : "md:col-span-3",
            index === figures.length - 1 && "col-span-2"
          )}
          style={{ "--i": index + 1 } as React.CSSProperties}
        >
          <Link
            href={figure.href}
            className={cn(
              "group relative flex h-full flex-col p-4 transition-colors duration-200 hover:bg-surface-2/60 focus-visible:-outline-offset-2 sm:p-5",
              figure.waiting && "bg-warning-soft/50"
            )}
          >
            {/* A rule that draws along the top edge on hover; always drawn when something is waiting. */}
            <span
              aria-hidden="true"
              className={cn(
                "absolute inset-x-0 top-0 h-0.5 origin-left transition-transform duration-300 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100",
                figure.waiting ? "scale-x-100 bg-warning" : "scale-x-0 bg-brand"
              )}
            />
            <span className="flex items-start justify-between gap-2">
              <span className="text-sm font-medium text-ink-2">{figure.label}</span>
              <ArrowUpRight
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-faint transition-transform duration-200 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand"
              />
            </span>
            <span className="mt-2 flex items-end justify-between gap-3">
              <CountUp
                value={figure.value}
                className="block font-display text-4xl font-semibold leading-none tabular-nums text-ink sm:text-[2.75rem]"
              />
              {figure.history && figure.history.some((count) => count > 0) && (
                <Sparkline values={figure.history} className={figure.stroke} />
              )}
            </span>
            <span className={cn("mt-2 block text-xs", figure.waiting ? "font-medium text-warning-ink" : "text-ink-3")}>
              {figure.detail}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** The last six months at a glance; the same counts are in the activity chart's table. */
function Sparkline({ values, className }: { values: number[]; className?: string }) {
  const width = 72;
  const height = 24;
  const peak = Math.max(1, ...values);
  const points = values.map((value, index) => [
    (index / (values.length - 1)) * (width - 6) + 3,
    height - 3 - (value / peak) * (height - 6),
  ]);
  const [lastX, lastY] = points[points.length - 1];

  return (
    <svg aria-hidden="true" width={width} height={height} viewBox={`0 0 ${width} ${height}`} className={cn("shrink-0", className)}>
      <polyline
        points={points.map((point) => point.join(",")).join(" ")}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength="1"
        className="draw-stroke intro"
      />
      <circle cx={lastX} cy={lastY} r="3" fill="currentColor" />
    </svg>
  );
}
