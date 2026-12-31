import React from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface OrbitIcon {
  icon: LucideIcon;
  /** Position of the tile's centre, as percentages of the field. */
  x: number;
  y: number;
  tone?: "ink" | "mint" | "sun";
}

const TONE = { ink: "text-ink", mint: "text-mint", sun: "text-sun" } as const;

/** Floating icon tiles on graph paper around some central content. The tiles are decoration. */
export function OrbitField({
  icons,
  children,
  className,
  loop = true,
}: {
  icons: OrbitIcon[];
  children: React.ReactNode;
  className?: string;
  /** Keep floating. Turn off where the page offers no way to pause it. */
  loop?: boolean;
}) {
  return (
    <div className={cn("relative isolate", className)}>
      <div aria-hidden="true" className="grid-paper absolute inset-0 -z-10" />
      {icons.map(({ icon: Icon, x, y, tone = "ink" }, index) => (
        <span
          key={index}
          aria-hidden="true"
          className="enter pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${x}%`, top: `${y}%`, "--i": index * 2 } as React.CSSProperties}
        >
          <span
            className={cn(
              "float flex h-10 w-10 items-center justify-center rounded-xl bg-surface shadow-lift sm:h-12 sm:w-12",
              !loop && "float-once"
            )}
            style={{ "--i": index } as React.CSSProperties}
          >
            <Icon className={cn("h-5 w-5", TONE[tone])} />
          </span>
        </span>
      ))}
      {children}
    </div>
  );
}
