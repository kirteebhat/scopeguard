"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import {
  Shield,
  LayoutDashboard,
  FolderKanban,
  ListChecks,
  GitPullRequestArrow,
  History,
  ChevronsUpDown,
  Users,
  Settings,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { Avatar } from "./Avatar";

export interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const NAV_SECTIONS: Array<{ label: string; items: NavItem[] }> = [
  {
    label: "Workspace",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { label: "Projects", href: "/projects", icon: FolderKanban },
      { label: "Deliverables", href: "/deliverables", icon: ListChecks },
      { label: "Change Requests", href: "/change-requests", icon: GitPullRequestArrow },
    ],
  },
  {
    label: "Management",
    items: [
      { label: "Team", href: "/settings/team", icon: Users },
      { label: "Activity", href: "/activity", icon: History },
    ],
  },
  {
    label: "Preferences",
    items: [{ label: "Settings", href: "/settings", icon: Settings }],
  },
];

export const NAV_ITEMS: NavItem[] = NAV_SECTIONS.flatMap((section) => section.items);

/**
 * The most specific match wins, so /settings/team highlights Team and not Settings too.
 * A single change request belongs to the Change Requests area.
 */
export function getActiveHref(pathname: string | null): string | null {
  if (!pathname) return null;
  if (pathname.startsWith("/changes/") || pathname === "/changes") return "/change-requests";
  const matches = NAV_ITEMS.filter(
    (item) => pathname === item.href || pathname.startsWith(item.href + "/")
  );
  return matches.sort((a, b) => b.href.length - a.href.length)[0]?.href ?? null;
}

export interface SidebarProps {
  workspaceName?: string;
  userEmail?: string;
  userRole?: string;
  onLogout?: () => void;
  className?: string;
}

export function Sidebar({
  workspaceName = "Workspace",
  userEmail = "",
  userRole = "member",
  onLogout,
  className,
}: SidebarProps) {
  const pathname = usePathname();
  const activeHref = getActiveHref(pathname);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const brandMark = (
    <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink text-canvas">
      <Shield aria-hidden="true" className="h-5 w-5" />
    </span>
  );

  return (
    <aside
      className={cn(
        "sticky top-0 z-40 flex h-dvh flex-col border-r border-line bg-sidebar select-none transition-[width] duration-200 ease-out",
        isCollapsed ? "w-[76px]" : "w-64",
        className
      )}
    >
      {/* Brand */}
      <div className={cn("flex h-14 shrink-0 items-center", isCollapsed ? "justify-center" : "justify-between px-4")}>
        {!isCollapsed && (
          <Link
            href="/dashboard"
            className="flex min-w-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            {brandMark}
            <span className="truncate text-lg font-bold tracking-tight text-ink" translate="no">
              ScopeGuard
            </span>
          </Link>
        )}
        <button
          type="button"
          onClick={() => setIsCollapsed(!isCollapsed)}
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!isCollapsed}
          className="group relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink-3 transition-colors hover:bg-surface-2 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          {isCollapsed ? (
            <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
          ) : (
            <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
          )}
          {isCollapsed && <RailTip label="Expand sidebar" />}
        </button>
      </div>

      {/* Workspace identity; opens workspace settings */}
      <div className="px-3 pt-1">
        <Link
          href="/settings"
          aria-label={isCollapsed ? `${workspaceName}, workspace settings` : undefined}
          className={cn(
            "group relative flex items-center gap-2.5 rounded-2xl border-[3px] border-frame bg-face transition-colors hover:border-line-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
            isCollapsed ? "h-11 justify-center" : "px-2.5 py-2"
          )}
        >
          <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-well text-sm font-semibold text-ink">
            {workspaceName.trim().charAt(0).toUpperCase() || "W"}
          </span>
          {isCollapsed ? (
            <RailTip label={workspaceName} />
          ) : (
            <>
              <span className="min-w-0 flex-1">
                <span className="sr-only">Workspace settings: </span>
                <span className="block truncate text-sm font-semibold text-ink">{workspaceName}</span>
                <span className="block text-xs capitalize text-ink-2">{userRole} access</span>
              </span>
              <ChevronsUpDown aria-hidden="true" className="h-4 w-4 shrink-0 rotate-90 text-faint" />
            </>
          )}
        </Link>
      </div>

      {/* Navigation. Collapsed, it must not clip the tooltips. */}
      <nav
        className={cn("flex-1 px-3 py-4", isCollapsed ? "overflow-visible" : "overflow-y-auto")}
        aria-label="Main Navigation"
      >
        {NAV_SECTIONS.map((section) => (
          <div key={section.label} className="mb-4">
            {isCollapsed ? (
              <div className="mx-auto mb-2 h-px w-6 bg-line" aria-hidden="true" />
            ) : (
              <p className="mb-1.5 px-3 text-xs font-medium uppercase text-ink-3">{section.label}</p>
            )}
            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const isActive = activeHref === item.href;
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                      aria-label={isCollapsed ? item.label : undefined}
                      className={cn(
                        "group relative flex min-h-10 items-center rounded-full text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
                        isCollapsed ? "justify-center" : "gap-3 px-3",
                        isActive
                          ? "font-medium text-canvas"
                          : "font-medium text-ink-2 hover:bg-surface-2/70 hover:text-ink"
                      )}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="sidebar-active"
                          aria-hidden="true"
                          className="absolute inset-0 rounded-full bg-ink"
                          transition={{ type: "spring", stiffness: 420, damping: 36 }}
                        />
                      )}
                      <Icon
                        className={cn(
                          "relative h-[18px] w-[18px] shrink-0 transition-transform duration-200 ease-out group-hover:scale-110",
                          isActive ? "text-canvas" : "text-ink-3 group-hover:text-ink-2"
                        )}
                      />
                      {isCollapsed ? (
                        <RailTip label={item.label} />
                      ) : (
                        <span className="relative truncate">{item.label}</span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Signed-in user */}
      <div
        className={cn(
          "flex shrink-0 items-center gap-2.5 border-t border-line p-3",
          isCollapsed && "flex-col"
        )}
      >
        <Avatar email={userEmail} />
        {!isCollapsed && (
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-ink" title={userEmail}>
              {userEmail}
            </p>
            <p className="text-xs capitalize text-ink-2">{userRole}</p>
          </div>
        )}
        <button
          type="button"
          onClick={onLogout}
          aria-label="Log out of application"
          className="group relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink-3 transition-colors hover:bg-danger-soft hover:text-danger-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          {isCollapsed && <RailTip label="Log out" />}
        </button>
      </div>
    </aside>
  );
}

/** Label shown beside a collapsed rail item on hover and keyboard focus. */
function RailTip({ label }: { label: string }) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-lg bg-deep px-2.5 py-1.5 text-xs font-medium text-on-deep opacity-0 shadow-pop transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
    >
      {label}
    </span>
  );
}
