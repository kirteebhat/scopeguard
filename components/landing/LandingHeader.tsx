"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Menu, Shield, X } from "lucide-react";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { ThemeSwitcher } from "@/components/theme/ThemeSwitcher";
import { cn } from "@/lib/utils";
import { DURATION, EASE_OUT, SLIDE } from "@/lib/motion";

const LINKS = [
  { href: "#how-it-works", label: "How It Works" },
  { href: "#workflow-example", label: "Approval Example" },
  { href: "#benefits", label: "Benefits" },
  { href: "#pricing", label: "Pricing" },
  { href: "#faq", label: "FAQ" },
];

interface LandingHeaderProps {
  isAuthenticated: boolean;
}

/** The id of the linked section currently crossing the upper middle of the screen. */
function useActiveSection(): string | null {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const visible = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(`#${entry.target.id}`);
          else visible.delete(`#${entry.target.id}`);
        }
        setActive(LINKS.find((link) => visible.has(link.href))?.href ?? null);
      },
      { rootMargin: "-30% 0px -60% 0px" }
    );
    for (const { href } of LINKS) {
      const section = document.querySelector(href);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, []);

  return active;
}

export function LandingHeader({ isAuthenticated }: LandingHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const active = useActiveSection();
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // While the menu is open: keep the page still, keep focus inside, and let Escape close it.
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const header = headerRef.current;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    header?.querySelector<HTMLAnchorElement>("#mobile-drawer a")?.focus({ preventScroll: true });
    // The page behind the menu is out of reach for screen readers too, not only for Tab.
    const behind = document.querySelectorAll("#main-content, footer");
    behind.forEach((element) => element.setAttribute("inert", ""));

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
        toggleRef.current?.focus();
        return;
      }
      if (event.key !== "Tab" || !header) return;
      const focusable = [...header.querySelectorAll<HTMLElement>("a[href], button")].filter(
        (element) => element.getClientRects().length > 0
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };

    const wide = window.matchMedia("(min-width: 1024px)");
    const closeWhenWide = () => wide.matches && setMobileMenuOpen(false);

    window.addEventListener("keydown", handleKeyDown);
    wide.addEventListener("change", closeWhenWide);
    return () => {
      document.body.style.overflow = overflow;
      behind.forEach((element) => element.removeAttribute("inert"));
      window.removeEventListener("keydown", handleKeyDown);
      wide.removeEventListener("change", closeWhenWide);
    };
  }, [mobileMenuOpen]);

  const close = () => setMobileMenuOpen(false);
  const solid = scrolled || mobileMenuOpen;

  return (
    <header
      ref={headerRef}
      className={cn(
        "on-stage fixed inset-x-0 top-0 z-40 border-b transition-[background-color,border-color] duration-300",
        solid ? "border-line bg-stage/90 backdrop-blur-md" : "border-transparent bg-transparent"
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 rounded-md xl:flex-1">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink text-stage">
            <Shield aria-hidden="true" className="h-4 w-4" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-ink sm:text-xl" translate="no">
            ScopeGuard
          </span>
        </Link>

        <nav aria-label="Sections" className="hidden items-center text-sm lg:mx-auto lg:flex xl:gap-1">
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              aria-current={active === link.href ? "location" : undefined}
              className={cn(
                "relative whitespace-nowrap rounded-md px-2 py-2 transition-colors duration-200 hover:text-ink xl:px-3",
                active === link.href ? "text-ink" : "text-ink-2"
              )}
            >
              {link.label}
              {active === link.href && (
                <motion.span
                  layoutId="nav-indicator"
                  transition={SLIDE}
                  aria-hidden="true"
                  className="absolute inset-x-2 bottom-0.5 h-0.5 bg-brand xl:inset-x-3"
                />
              )}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-3 lg:ml-0 xl:flex-1 xl:justify-end">
          {/* The narrowest phones have no room for it here; it moves into the menu. */}
          <ThemeSwitcher className="hidden min-[360px]:inline-flex" />
          <div className="hidden items-center gap-2 lg:flex">
            {isAuthenticated ? (
              <ButtonLink href="/dashboard" variant="accent" size="md">
                Go to Dashboard
              </ButtonLink>
            ) : (
              <>
                <ButtonLink href="/login" variant="ghost" size="md">
                  Sign in
                </ButtonLink>
                <ButtonLink href="/signup" variant="accent" size="md">
                  Start Free
                </ButtonLink>
              </>
            )}
          </div>
        </div>

        <button
          ref={toggleRef}
          type="button"
          onClick={() => setMobileMenuOpen((open) => !open)}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-ink transition-colors hover:bg-surface-2 active:bg-surface-2 lg:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-drawer"
        >
          {mobileMenuOpen ? <X aria-hidden="true" className="h-6 w-6" /> : <Menu aria-hidden="true" className="h-6 w-6" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            {/* Tapping anywhere below the menu closes it. */}
            <motion.div
              key="backdrop"
              aria-hidden="true"
              onClick={close}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: DURATION.micro }}
              className="absolute inset-x-0 top-16 h-[100dvh] bg-overlay lg:hidden"
            />
            <motion.div
              key="drawer"
              id="mobile-drawer"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: DURATION.ui, ease: EASE_OUT }}
              className="absolute inset-x-0 top-16 max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-b border-line bg-stage px-4 pb-6 pt-2 lg:hidden"
            >
              <nav aria-label="Sections" className="flex flex-col">
                {LINKS.map((link, index) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={close}
                    aria-current={active === link.href ? "location" : undefined}
                    className="enter flex min-h-12 items-center justify-between border-b border-divider font-display text-lg text-ink active:bg-surface-2 aria-[current]:text-brand-ink"
                    style={{ "--i": index } as React.CSSProperties}
                  >
                    {link.label}
                  </a>
                ))}
              </nav>

              <div className="flex flex-col gap-2.5 pt-5">
                {isAuthenticated ? (
                  <ButtonLink href="/dashboard" onClick={close} variant="accent" size="lg" className="w-full">
                    Go to Dashboard
                  </ButtonLink>
                ) : (
                  <>
                    <ButtonLink href="/signup" onClick={close} variant="accent" size="lg" className="w-full">
                      Start Free
                    </ButtonLink>
                    <ButtonLink href="/login" onClick={close} variant="outline" size="lg" className="w-full">
                      Sign in
                    </ButtonLink>
                  </>
                )}
              </div>

              <div className="mt-5 flex items-center justify-between gap-3 text-sm text-ink-2 min-[360px]:hidden">
                Theme
                <ThemeSwitcher />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
