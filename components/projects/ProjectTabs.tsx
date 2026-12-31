"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

/** Moves between the three pages of one project. */
export function ProjectTabs({ projectId }: { projectId: string }) {
  const pathname = usePathname();
  const base = `/projects/${projectId}`;
  const tabs = [
    { href: base, label: "Overview" },
    { href: `${base}/changes`, label: "Change requests" },
    { href: `${base}/settings`, label: "Settings" },
  ];

  return (
    <nav aria-label="Project sections" className="flex w-fit max-w-full gap-1 overflow-x-auto rounded-full bg-face p-1">
      {tabs.map((tab) => {
        const active = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative flex min-h-10 shrink-0 items-center rounded-full px-3 text-sm font-medium transition-colors focus-visible:-outline-offset-2 sm:px-4",
              active ? "text-canvas" : "text-ink-2 hover:text-ink"
            )}
          >
            {active && (
              <motion.span
                layoutId="project-tab"
                aria-hidden="true"
                className="absolute inset-0 rounded-full bg-ink"
                transition={{ type: "spring", stiffness: 420, damping: 36 }}
              />
            )}
            <span className="relative whitespace-nowrap">{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
