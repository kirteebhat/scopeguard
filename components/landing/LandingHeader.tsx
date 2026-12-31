"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Shield, Menu, X, ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { ThemeSwitcher } from "@/components/theme/ThemeSwitcher";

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

export function LandingHeader({ isAuthenticated }: LandingHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-[background-color,border-color] duration-200 ${
        scrolled ? "border-line bg-canvas/95 backdrop-blur-md" : "border-transparent bg-canvas"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-brand lg:flex-1"
          >
            <div className="w-8 h-8 rounded-full bg-ink text-canvas flex items-center justify-center">
              <Shield aria-hidden="true" className="w-4 h-4" />
            </div>
            <span className="text-lg sm:text-xl font-bold tracking-tight text-ink" translate="no">
              ScopeGuard
            </span>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm text-ink">
            {LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="rounded-md py-1 underline-offset-8 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Theme and account actions */}
          <div className="ml-auto mr-2 flex items-center gap-3 lg:mr-0 lg:ml-0 lg:flex-1 lg:justify-end">
            <ThemeSwitcher />
          <div className="hidden lg:flex items-center gap-3">
            {isAuthenticated ? (
              <ButtonLink
                href="/dashboard"
                variant="primary"
                size="md"
                rightIcon={<ArrowRight aria-hidden="true" className="w-4 h-4" />}
              >
                Go to Dashboard
              </ButtonLink>
            ) : (
              <>
                <ButtonLink href="/login" variant="ghost" size="md">
                  Sign in
                </ButtonLink>
                <ButtonLink href="/signup" variant="primary" size="md">
                  Start Free
                </ButtonLink>
              </>
            )}
          </div>
          </div>

          {/* Mobile Menu Toggle Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-lg text-ink-2 hover:text-ink hover:bg-surface-2 focus:outline-none focus:ring-2 focus:ring-brand"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X aria-hidden="true" className="w-6 h-6" /> : <Menu aria-hidden="true" className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div
          id="mobile-drawer"
          className="enter lg:hidden border-b border-line bg-surface px-4 pt-2 pb-6 space-y-4 shadow-lg"
        >
          <nav className="flex flex-col space-y-1 pt-2 text-base font-medium text-ink">
            {LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2.5 hover:bg-surface-2"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="pt-3 border-t border-divider flex flex-col gap-2.5">
            {isAuthenticated ? (
              <ButtonLink
                href="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                variant="primary"
                size="md"
                className="w-full justify-center"
              >
                Go to Dashboard
              </ButtonLink>
            ) : (
              <>
                <ButtonLink
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  variant="outline"
                  size="md"
                  className="w-full justify-center"
                >
                  Sign in
                </ButtonLink>
                <ButtonLink
                  href="/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  variant="primary"
                  size="md"
                  className="w-full justify-center"
                >
                  Start Free
                </ButtonLink>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
