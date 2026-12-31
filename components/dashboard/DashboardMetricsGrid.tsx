import React from "react";
import Link from "next/link";
import { CheckCircle2, Clock, FolderKanban, ListChecks, XCircle } from "lucide-react";
import { CountUp } from "@/components/motion/CountUp";
import { cn } from "@/lib/utils";
import type { DashboardMetrics } from "@/lib/data/dashboard";
import type { DeliverableProgress, MonthBucket } from "@/lib/domain/overview";

interface DashboardMetricsGridProps {
  metrics: DashboardMetrics;
  deliverables: DeliverableProgress;
  thisMonth: MonthBucket;
  /** Days the oldest pending proposal has been with a client; null when none is pending. */
  longestWaitingDays: number | null;
}

const days = (count: number) => `${count} ${count === 1 ? "day" : "days"}`;

export function DashboardMetricsGrid({
  metrics,
  deliverables,
  thisMonth,
  longestWaitingDays,
}: DashboardMetricsGridProps) {
  const figures = [
    {
      label: "Active Projects",
      value: metrics.activeProjectsCount,
      detail: `of ${metrics.totalProjectsCount} ${metrics.totalProjectsCount === 1 ? "project" : "projects"} in total`,
      icon: FolderKanban,
      chip: "bg-brand-soft text-brand-ink",
      href: "/projects",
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
      icon: Clock,
      chip: "bg-warning-soft text-warning-ink",
      href: "/change-requests?status=pending_approval",
      highlight: true,
    },
    {
      label: "Open Deliverables",
      value: deliverables.open,
      detail:
        deliverables.percent === null
          ? "No deliverables yet"
          : `${deliverables.percent}% of deliverables complete`,
      icon: ListChecks,
      chip: "bg-accent-soft text-accent-ink",
      href: "/deliverables",
    },
    {
      label: "Approved Changes",
      value: metrics.approvedChangesCount,
      detail: `${thisMonth.approved} approved this month`,
      icon: CheckCircle2,
      chip: "bg-success-soft text-success-ink",
      href: "/change-requests?status=approved",
    },
    {
      label: "Rejected Changes",
      value: metrics.rejectedChangesCount,
      detail: `${thisMonth.declined} declined this month`,
      icon: XCircle,
      chip: "bg-danger-soft text-danger-ink",
      href: "/change-requests?status=rejected",
    },
  ];

  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-6 xl:grid-cols-5 xl:gap-4">
      {figures.map((figure, index) => {
        const Icon = figure.icon;
        const deep = "highlight" in figure;
        return (
          <li
            key={figure.label}
            className={cn(
              "enter intro xl:col-span-1",
              index < 3 ? "md:col-span-2" : "md:col-span-3",
              index === figures.length - 1 && "col-span-2"
            )}
            style={{ "--i": index } as React.CSSProperties}
          >
            <Link
              href={figure.href}
              className={cn(
                "group flex h-full flex-col p-4 transition-[transform,box-shadow,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand sm:p-5",
                deep ? "panel-deep" : "panel hover:border-line-strong"
              )}
            >
              <span className="flex items-start justify-between gap-2">
                <span className={cn("min-h-10 text-sm font-medium", deep ? "text-on-deep-2" : "text-ink-2")}>
                  {figure.label}
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "-mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-transform duration-200 ease-out group-hover:scale-110",
                    figure.chip
                  )}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
              </span>
              <CountUp
                value={figure.value}
                className={cn(
                  "mt-2 block text-4xl font-medium leading-none tracking-[-0.03em] tabular-nums",
                  !deep && "text-ink"
                )}
              />
              <span className={cn("mt-2 block text-xs", deep ? "text-on-deep-2" : "text-ink-2")}>{figure.detail}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Approved additional charges, one line per currency. Currencies are never summed. */
export function ApprovedCharges({ metrics }: { metrics: DashboardMetrics }) {
  const charges = metrics.approvedChargesByCurrency;
  const hasMultipleCurrencies = charges.length > 1;

  return (
    <section
      aria-labelledby="approved-charges-heading"
      className="panel-deep flex h-full flex-col p-5 sm:p-6"
    >
      <h2 id="approved-charges-heading" className="headline text-base">
        Approved Additional Scope Charges
      </h2>
      <p className="mt-1 text-xs text-on-deep-2">From accepted change requests only.</p>

      {charges.length === 0 ? (
        <p className="mt-auto pt-6 text-sm text-on-deep-2">
          No change request has been approved yet.
        </p>
      ) : (
        <ul className="pt-4">
          {charges.map((item) => (
            <li
              key={item.currency}
              className={cn(
                "flex flex-wrap items-baseline justify-between gap-x-3",
                hasMultipleCurrencies ? "border-t border-on-deep/10 py-2.5 last:pb-0" : "pt-1"
              )}
            >
              <span
                className={cn(
                  "font-medium tracking-[-0.02em] tabular-nums",
                  hasMultipleCurrencies ? "text-2xl" : "text-4xl"
                )}
              >
                {item.formatted}
              </span>
              <span className="text-xs text-on-deep-2">
                {item.currency}, {item.approvedCount} approved{" "}
                {item.approvedCount === 1 ? "change" : "changes"}
              </span>
            </li>
          ))}
        </ul>
      )}

      {hasMultipleCurrencies && (
        <p className="mt-auto pt-4 text-xs text-on-deep-2">
          Currencies are listed separately and never added together.
        </p>
      )}
    </section>
  );
}
