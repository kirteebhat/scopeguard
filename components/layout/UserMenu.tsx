"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { LogOut, Settings, Users } from "lucide-react";
import { Avatar } from "./Avatar";

interface UserMenuProps {
  email: string;
  role: string;
  workspaceName: string;
  onLogout?: () => void;
}

const itemClass =
  "flex min-h-10 w-full items-center gap-2.5 rounded-lg px-3 text-sm font-medium text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand";

/** A disclosure popover: plain links and a button, so normal Tab order applies. */
export function UserMenu({ email, role, workspaceName, onLogout }: UserMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const pathname = usePathname();

  useEffect(() => setIsOpen(false), [pathname]);

  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setIsOpen(false);
      triggerRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  return (
    <div
      ref={rootRef}
      className="relative"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsOpen(false);
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-controls={panelId}
        aria-label="Account menu"
        className="flex h-10 w-10 items-center justify-center rounded-full transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
      >
        <Avatar email={email} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            id={panelId}
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98, transition: { duration: 0.1 } }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 top-12 z-40 w-64 origin-top-right rounded-2xl border border-line bg-elevated p-2 shadow-pop"
          >
            <div className="border-b border-divider px-3 pb-3 pt-1.5">
              <p className="truncate text-sm font-semibold text-ink" title={email}>
                {email}
              </p>
              <p className="truncate text-xs text-ink-2">
                <span className="capitalize">{role}</span> at {workspaceName}
              </p>
            </div>
            <div className="pt-2">
              <Link href="/settings" className={itemClass}>
                <Settings className="h-4 w-4" aria-hidden="true" />
                Workspace settings
              </Link>
              <Link href="/settings/team" className={itemClass}>
                <Users className="h-4 w-4" aria-hidden="true" />
                Team members
              </Link>
              <button type="button" onClick={onLogout} className={itemClass}>
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Sign out
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
