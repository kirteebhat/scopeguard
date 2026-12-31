"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";

interface Crumb {
  label: string;
  href?: string;
}

/** Trail built from the URL alone; parents are linked only where that route exists. */
function getCrumbs(pathname: string): Crumb[] {
  const [first, second, third] = pathname.split("/").filter(Boolean);
  const projects: Crumb = { label: "Projects", href: "/projects" };

  if (first === "projects") {
    if (!second) return [{ label: "Projects" }];
    if (second === "new") return [projects, { label: "New project" }];
    if (!third) return [projects, { label: "Project overview" }];
    const project: Crumb = { label: "Project", href: `/projects/${second}` };
    return [projects, project, { label: third === "settings" ? "Project settings" : "Change requests" }];
  }
  if (first === "changes") {
    return [
      { label: "Change requests", href: "/change-requests" },
      { label: second === "new" ? "New change request" : "Change request" },
    ];
  }
  if (first === "change-requests") return [{ label: "Change requests" }];
  if (first === "deliverables") return [{ label: "Deliverables" }];
  if (first === "activity") return [{ label: "Activity" }];
  if (first === "settings") {
    return second === "team"
      ? [{ label: "Settings", href: "/settings" }, { label: "Team" }]
      : [{ label: "Settings" }];
  }
  if (first === "dashboard") return [{ label: "Dashboard" }];
  return [];
}

export function Breadcrumbs({ pageTitle }: { pageTitle?: string }) {
  const pathname = usePathname();
  const crumbs = pageTitle ? [{ label: pageTitle }] : getCrumbs(pathname ?? "");

  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex items-center gap-1.5 text-sm">
        {crumbs.map((crumb, index) => (
          <li key={crumb.label} className="flex items-center gap-1.5">
            {index > 0 && <ChevronRight aria-hidden="true" className="h-3.5 w-3.5 text-faint" />}
            {crumb.href ? (
              <Link
                href={crumb.href}
                className="rounded text-ink-2 transition-colors hover:text-brand-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                {crumb.label}
              </Link>
            ) : (
              <span aria-current="page" className="font-semibold text-ink">
                {crumb.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
