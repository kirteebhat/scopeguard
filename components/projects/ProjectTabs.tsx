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
    <nav aria-label="Project sections" className="flex gap-1 overflow-x-auto border-b border-line">
      {tabs.map((tab) => {
        const active = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative flex min-h-11 shrink-0 items-center px-3 text-sm transition-colors focus-visible:-outline-offset-2",
              active ? "font-semibold text-ink" : "font-medium text-ink-2 hover:text-ink"
            )}
          >
            {tab.label}
            {active && (
              <motion.span
                layoutId="project-tab"
                aria-hidden="true"
                className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-brand"
                transition={{ type: "spring", stiffness: 420, damping: 36 }}
              />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
