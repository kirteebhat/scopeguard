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
    <div role="group" aria-label={label} className="flex w-fit max-w-full gap-1 overflow-x-auto rounded-full bg-face p-1">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
            className={cn(
              "flex min-h-10 shrink-0 touch-manipulation items-center gap-2 rounded-full pl-4 pr-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand",
              selected ? "bg-ink text-canvas" : "text-ink-2 hover:text-ink"
            )}
          >
            {option.label}
            <span
              className={cn(
                "min-w-6 rounded-full bg-canvas px-1.5 py-0.5 text-center text-xs tabular-nums",
                selected ? "text-ink" : "text-ink-2"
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
