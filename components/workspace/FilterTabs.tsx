"use client";

import React from "react";
import { cn } from "@/lib/utils";

export interface FilterOption {
  value: string;
  label: string;
  count: number;
}

/** A row of status filters with live counts. Scrolls sideways on narrow screens. */
export function FilterTabs({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: FilterOption[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div role="group" aria-label={label} className="-mx-1 flex gap-1 overflow-x-auto px-1 py-1">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
            className={cn(
              "flex min-h-10 shrink-0 touch-manipulation items-center gap-2 rounded-lg px-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
              selected
                ? "bg-brand-soft font-semibold text-brand-ink"
                : "font-medium text-ink-2 hover:bg-surface hover:text-ink"
            )}
          >
            {option.label}
            <span
              className={cn(
                "rounded-md px-1.5 text-xs tabular-nums",
                selected ? "bg-surface text-brand-ink" : "bg-surface-2 text-ink-2"
              )}
            >
              {option.count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
