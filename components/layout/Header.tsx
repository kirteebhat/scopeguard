"use client";

import React from "react";
import { Menu, Shield } from "lucide-react";
import Link from "next/link";
import { ThemeSwitcher } from "@/components/theme/ThemeSwitcher";
import { Breadcrumbs } from "./Breadcrumbs";
import { UserMenu } from "./UserMenu";

export interface HeaderProps {
  onOpenMobileNav: () => void;
  workspaceName?: string;
  userEmail?: string;
  userRole?: string;
  pageTitle?: string;
  onLogout?: () => void;
}

export function Header({
  onOpenMobileNav,
  workspaceName = "Workspace",
  userEmail = "",
  userRole = "member",
  pageTitle,
  onLogout,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-line bg-canvas/90 px-3 backdrop-blur-md sm:px-6 lg:px-10">
      {/* Mobile brand & toggle */}
      <div className="flex min-w-0 items-center gap-1.5 lg:hidden">
        <button
          type="button"
          onClick={onOpenMobileNav}
          aria-label="Open navigation menu"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-ink-2 hover:bg-surface-2 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <Link href="/dashboard" className="flex min-w-0 items-center gap-2" aria-label="ScopeGuard dashboard">
          <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand text-on-brand">
            <Shield aria-hidden="true" className="h-4 w-4" />
          </span>
          <span className="hidden truncate font-display text-base font-extrabold tracking-[-0.02em] text-ink min-[420px]:block" translate="no">
            ScopeGuard
          </span>
        </Link>
      </div>

      <div className="hidden min-w-0 lg:block">
        <Breadcrumbs pageTitle={pageTitle} />
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <ThemeSwitcher />
        <UserMenu
          email={userEmail}
          role={userRole}
          workspaceName={workspaceName}
          onLogout={onLogout}
        />
      </div>
    </header>
  );
}
