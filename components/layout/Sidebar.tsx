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
    label: "Work",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { label: "Projects", href: "/projects", icon: FolderKanban },
    ],
  },
  {
    label: "Workspace",
    items: [
      { label: "Team", href: "/settings/team", icon: Users },
      { label: "Settings", href: "/settings", icon: Settings },
    ],
  },
];

export const NAV_ITEMS: NavItem[] = NAV_SECTIONS.flatMap((section) => section.items);

/**
 * The most specific match wins, so /settings/team highlights Team and not Settings too.
 * Change request pages belong to the Projects area.
 */
export function getActiveHref(pathname: string | null): string | null {
  if (!pathname) return null;
  if (pathname.startsWith("/changes")) return "/projects";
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

  return (
    <aside
      className={cn(
        "sticky top-0 flex h-dvh flex-col border-r border-line bg-sidebar select-none",
        isCollapsed ? "w-[76px]" : "w-64",
        className
      )}
    >
      {/* Brand */}
      <div className={cn("flex h-16 shrink-0 items-center", isCollapsed ? "justify-center" : "justify-between px-4")}>
        {!isCollapsed && (
          <Link
            href="/dashboard"
            className="flex min-w-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand text-on-brand">
              <Shield aria-hidden="true" className="h-5 w-5" />
            </span>
            <span className="truncate font-display text-lg font-extrabold tracking-[-0.02em] text-ink" translate="no">
              ScopeGuard
            </span>
          </Link>
        )}
        <button
          type="button"
          onClick={() => setIsCollapsed(!isCollapsed)}
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-ink-3 transition-colors hover:bg-surface-2 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          {isCollapsed ? (
            <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
          ) : (
            <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Workspace identity */}
      {!isCollapsed && (
        <div className="mx-3 rounded-xl bg-surface-2/60 px-3 py-2.5">
          <p className="truncate text-sm font-semibold text-ink" title={workspaceName}>
            {workspaceName}
          </p>
          <p className="text-xs capitalize text-ink-2">{userRole} access</p>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Main Navigation">
        {NAV_SECTIONS.map((section) => (
          <div key={section.label} className="mb-5">
            {isCollapsed ? (
              <div className="mx-auto mb-2 h-px w-6 bg-line" aria-hidden="true" />
            ) : (
              <p className="mb-1.5 px-3 text-xs font-medium text-ink-3">{section.label}</p>
            )}
            <ul className="space-y-1">
              {section.items.map((item) => {
                const isActive = activeHref === item.href;
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                      aria-label={isCollapsed ? item.label : undefined}
                      title={isCollapsed ? item.label : undefined}
                      className={cn(
                        "group relative flex min-h-10 items-center rounded-lg text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
                        isCollapsed ? "justify-center" : "gap-3 px-3",
                        isActive
                          ? "font-semibold text-brand-ink"
                          : "font-medium text-ink-2 hover:bg-surface-2/70 hover:text-ink"
                      )}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="sidebar-active"
                          aria-hidden="true"
                          className="absolute inset-0 rounded-lg bg-brand-soft"
                          transition={{ type: "spring", stiffness: 420, damping: 36 }}
                        />
                      )}
                      <Icon
                        className={cn(
                          "relative h-[18px] w-[18px] shrink-0",
                          isActive ? "text-brand" : "text-ink-3 group-hover:text-ink-2"
                        )}
                      />
                      {!isCollapsed && <span className="relative truncate">{item.label}</span>}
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
          title="Log out"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-ink-3 transition-colors hover:bg-danger-soft hover:text-danger-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}
