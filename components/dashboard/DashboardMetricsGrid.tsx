import React from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Clock, FolderKanban, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { DashboardMetrics } from "@/lib/data/dashboard";

interface DashboardMetricsGridProps {
  metrics: DashboardMetrics;
}

export function DashboardMetricsGrid({ metrics }: DashboardMetricsGridProps) {
  const figures = [
    {
      label: "Active Projects",
      value: metrics.activeProjectsCount,
      detail: `${metrics.totalProjectsCount} total ${metrics.totalProjectsCount === 1 ? "project" : "projects"} in workspace`,
      icon: FolderKanban,
      tone: "text-brand",
      href: "/projects",
    },
    {
      label: "Pending Approvals",
      value: metrics.pendingApprovalsCount,
      detail: "Awaiting client approval decision",
      icon: Clock,
      tone: "text-warning",
      href: undefined,
    },
    {
      label: "Approved Changes",
      value: metrics.approvedChangesCount,
      detail: "Client-accepted scope expansions",
      icon: CheckCircle2,
      tone: "text-success",
      href: undefined,
    },
    {
      label: "Rejected Changes",
      value: metrics.rejectedChangesCount,
      detail: "Declined client scope proposals",
      icon: XCircle,
      tone: "text-danger",
      href: undefined,
    },
  ];

  return (
    // One band of figures rather than four separate cards.
    <div className="panel enter grid grid-cols-2 overflow-hidden lg:grid-cols-4">
        {figures.map((figure, index) => {
          const Icon = figure.icon;
          const body = (
            <>
              <span className="flex items-center gap-2 text-sm font-medium text-ink-2">
                <Icon className={cn("h-4 w-4 shrink-0", figure.tone)} aria-hidden="true" />
                {figure.label}
                {figure.href && (
                  <ArrowUpRight
                    aria-hidden="true"
                    className="ml-auto h-4 w-4 text-ink-3 transition-transform duration-200 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand"
                  />
                )}
              </span>
              <span className="mt-2 block font-display text-4xl font-extrabold leading-none tracking-[-0.03em] text-ink tabular-nums sm:text-5xl">
                {figure.value}
              </span>
              <span className="mt-2 block text-xs text-ink-2">{figure.detail}</span>
            </>
          );
          // 2x2 on small screens, one row from lg.
          const cellClass = cn(
            "block p-5 sm:p-6",
            index % 2 === 1 && "border-l border-divider",
            index > 1 && "border-t border-divider lg:border-t-0",
            index > 0 && "lg:border-l"
          );
          return figure.href ? (
            <Link
              key={figure.label}
              href={figure.href}
              className={cn(cellClass, "group transition-colors hover:bg-surface-2/50 focus-visible:-outline-offset-2")}
            >
              {body}
            </Link>
          ) : (
            <div key={figure.label} className={cellClass}>
              {body}
            </div>
          );
        })}
      </div>
  );
}

/** Approved additional charges, one line per currency. Currencies are never summed. */
export function ApprovedCharges({ metrics }: DashboardMetricsGridProps) {
  const charges = metrics.approvedChargesByCurrency;
  const hasMultipleCurrencies = charges.length > 1;

  return (
    <section
      aria-labelledby="approved-charges-heading"
      className="enter rounded-2xl bg-deep p-5 text-on-deep shadow-lift sm:p-6"
      style={{ "--i": 1 } as React.CSSProperties}
    >
      <h2 id="approved-charges-heading" className="text-base font-bold tracking-tight">
        Approved Additional Scope Charges
      </h2>
      <p className="mt-1 text-xs text-on-deep-2">From accepted change requests only.</p>

      {charges.length === 0 ? (
        <div className="pt-5">
          <p className="font-display text-4xl font-extrabold tracking-[-0.03em]">$0.00</p>
          <p className="mt-1 text-xs text-on-deep-2">0 approved scope expansions recorded</p>
        </div>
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
                  "font-display font-extrabold tracking-[-0.02em] tabular-nums",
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
        <p className="mt-4 text-xs text-on-deep-2">
          Currencies are listed separately and never added together.
        </p>
      )}
    </section>
  );
}
