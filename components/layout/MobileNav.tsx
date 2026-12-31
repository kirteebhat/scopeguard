"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/lib/utils";
import { Shield, X, LogOut } from "lucide-react";
import { NAV_SECTIONS, getActiveHref } from "./Sidebar";
import { Avatar } from "./Avatar";

export interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
  workspaceName?: string;
  userEmail?: string;
  userRole?: string;
  onLogout?: () => void;
}

export function MobileNav({
  isOpen,
  onClose,
  workspaceName = "Workspace",
  userEmail = "",
  userRole = "member",
  onLogout,
}: MobileNavProps) {
  const pathname = usePathname();
  const activeHref = getActiveHref(pathname);
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  // Scroll lock, Escape, focus trap and focus restore while the drawer is open.
  useEffect(() => {
    if (!isOpen) return;

    const previous = document.activeElement as HTMLElement | null;
    const origOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab" || !drawerRef.current) return;
      const focusable = drawerRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = origOverflow;
      previous?.focus();
    };
  }, [isOpen, onClose]);

  // Close automatically on route change
  const prevPathnameRef = useRef(pathname);
  useEffect(() => {
    if (prevPathnameRef.current !== pathname) {
      prevPathnameRef.current = pathname;
      onClose();
    }
  }, [pathname, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="presentation">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-overlay"
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Drawer */}
          <motion.div
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%", transition: { duration: 0.18 } }}
            transition={{ type: "spring", damping: 34, stiffness: 340 }}
            className="fixed inset-y-0 left-0 z-50 flex w-80 max-w-[85vw] flex-col overscroll-contain bg-sidebar shadow-pop"
          >
            <div className="flex h-16 shrink-0 items-center justify-between px-4">
              <div className="flex items-center gap-2.5">
                <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-canvas">
                  <Shield aria-hidden="true" className="h-5 w-5" />
                </span>
                <span className="text-lg font-bold tracking-tight text-ink" translate="no">
                  ScopeGuard
                </span>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Close menu"
                className="flex h-11 w-11 items-center justify-center rounded-full text-ink-2 hover:bg-surface-2 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mx-3 rounded-2xl border-[3px] border-frame bg-face px-3 py-2.5">
              <p className="truncate text-sm font-semibold text-ink">{workspaceName}</p>
              <p className="text-xs capitalize text-ink-2">{userRole} access</p>
            </div>

            <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Mobile Navigation Links">
              {NAV_SECTIONS.map((section) => (
                <div key={section.label} className="mb-5">
                  <p className="mb-1.5 px-3 text-xs font-medium uppercase text-ink-3">{section.label}</p>
                  <ul className="space-y-1">
                    {section.items.map((item) => {
                      const isActive = activeHref === item.href;
                      const Icon = item.icon;
                      return (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            aria-current={isActive ? "page" : undefined}
                            onClick={isActive ? onClose : undefined}
                            className={cn(
                              "flex min-h-11 items-center gap-3 rounded-full px-4 text-sm transition-colors",
                              isActive
                                ? "bg-ink font-medium text-canvas"
                                : "font-medium text-ink-2 hover:bg-surface-2 hover:text-ink"
                            )}
                          >
                            <Icon className={cn("h-[18px] w-[18px] shrink-0", isActive ? "text-canvas" : "text-ink-3")} />
                            <span>{item.label}</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </nav>

            <div className="flex shrink-0 items-center gap-2.5 border-t border-line p-4 pb-safe">
              <Avatar email={userEmail} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-ink">{userEmail}</p>
                <p className="text-xs capitalize text-ink-2">{userRole}</p>
              </div>
              <button
                type="button"
                onClick={onLogout}
                aria-label="Log out of application"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-3 transition-colors hover:bg-danger-soft hover:text-danger-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
