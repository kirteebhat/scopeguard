"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Shield, Menu, X, ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { ThemeSwitcher } from "@/components/theme/ThemeSwitcher";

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
      className={`sticky top-0 z-40 transition-[background-color,box-shadow,border-color] duration-200 ${
        scrolled
          ? "bg-surface/95 backdrop-blur-md shadow-xs border-b border-line"
          : "bg-surface border-b border-divider"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded-lg"
          >
            <div className="w-9 h-9 rounded-xl bg-brand text-on-brand flex items-center justify-center shadow-xs">
              <Shield aria-hidden="true" className="w-5 h-5" />
            </div>
            <span className="text-lg sm:text-xl font-bold tracking-tight text-ink" translate="no">
              ScopeGuard
            </span>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-6 xl:gap-8 text-sm font-medium text-ink-2">
            <a
              href="#how-it-works"
              className="hover:text-brand transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded-md px-1 py-0.5"
            >
              How It Works
            </a>
            <a
              href="#workflow-example"
              className="hover:text-brand transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded-md px-1 py-0.5"
            >
              Approval Example
            </a>
            <a
              href="#benefits"
              className="hover:text-brand transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded-md px-1 py-0.5"
            >
              Benefits
            </a>
            <a
              href="#pricing"
              className="hover:text-brand transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded-md px-1 py-0.5"
            >
              Pricing
            </a>
            <a
              href="#faq"
              className="hover:text-brand transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded-md px-1 py-0.5"
            >
              FAQ
            </a>
          </nav>

          <ThemeSwitcher className="ml-auto mr-2 lg:ml-0 lg:mr-0" />

          {/* Desktop Auth CTAs */}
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
                <ButtonLink
                  href="/signup"
                  variant="primary"
                  size="md"
                  rightIcon={<ArrowRight aria-hidden="true" className="w-4 h-4" />}
                >
                  Start Free
                </ButtonLink>
              </>
            )}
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
          <nav className="flex flex-col space-y-3 pt-2 text-base font-medium text-ink-2">
            <a
              href="#how-it-works"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg hover:bg-surface-2/60 hover:text-brand"
            >
              How It Works
            </a>
            <a
              href="#workflow-example"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg hover:bg-surface-2/60 hover:text-brand"
            >
              Approval Example
            </a>
            <a
              href="#benefits"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg hover:bg-surface-2/60 hover:text-brand"
            >
              Benefits
            </a>
            <a
              href="#pricing"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg hover:bg-surface-2/60 hover:text-brand"
            >
              Pricing
            </a>
            <a
              href="#faq"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg hover:bg-surface-2/60 hover:text-brand"
            >
              FAQ
            </a>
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
