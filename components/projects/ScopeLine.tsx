import React from "react";
import { cn } from "@/lib/utils";
import { formatMinorToCurrency } from "@/lib/domain/money";

interface ScopeLineProps {
  /** Amounts in integer minor units, all in the same currency. */
  baselineMinor: number;
  approvedMinor: number;
  pendingMinor?: number;
  currency: string;
  size?: "sm" | "lg";
  /** Stagger position for the one-time draw animation. */
  index?: number;
  className?: string;
}

/**
 * The scope line: what was agreed, what the client has approved since, and what is still waiting.
 * Segments are proportional within one project only; currencies are never compared.
 */
export function ScopeLine({
  baselineMinor,
  approvedMinor,
  pendingMinor = 0,
  currency,
  size = "sm",
  index = 0,
  className,
}: ScopeLineProps) {
  const segments = [
    { key: "Agreed", minor: baselineMinor, className: "bg-chart-baseline" },
    { key: "Approved additions", minor: approvedMinor, className: "bg-chart-approved" },
    { key: "Pending estimates", minor: pendingMinor, className: "scope-pending" },
  ].filter((segment) => segment.minor > 0);

  const label = segments
    .map((segment) => `${segment.key} ${formatMinorToCurrency(segment.minor, currency)}`)
    .join(", ");

  return (
    <div
      role="img"
      aria-label={label || "No contract value recorded"}
      className={cn(
        "flex w-full gap-0.5 overflow-hidden rounded-full bg-surface-2",
        size === "lg" ? "h-4" : "h-2",
        className
      )}
    >
      {segments.map((segment, position) => (
        <span
          key={segment.key}
          title={`${segment.key}: ${formatMinorToCurrency(segment.minor, currency)}`}
          className={cn("grow-x block h-full min-w-1.5", segment.className)}
          style={{ flex: `${segment.minor} 1 0%`, "--i": index + position } as React.CSSProperties}
        />
      ))}
    </div>
  );
}

export function ScopeLegend({ showPending = false }: { showPending?: boolean }) {
  return (
    <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-2">
      <li className="flex items-center gap-1.5">
        <span aria-hidden="true" className="h-2 w-4 rounded-full bg-chart-baseline" />
        Agreed
      </li>
      <li className="flex items-center gap-1.5">
        <span aria-hidden="true" className="h-2 w-4 rounded-full bg-chart-approved" />
        Approved additions
      </li>
      {showPending && (
        <li className="flex items-center gap-1.5">
          <span aria-hidden="true" className="scope-pending h-2 w-4 rounded-full" />
          Pending estimates
        </li>
      )}
    </ul>
  );
}
