import React from "react";
import Link from "next/link";
import { Brand } from "@/components/layout/Brand";

export function LandingFooter() {
  return (
    <footer className="border-t border-line bg-footer pb-10 pt-14 text-ink-2 sm:pt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand Column */}
          <div className="md:col-span-1 space-y-3">
            <Brand className="-ml-1 text-ink" />
            <p className="text-xs text-ink-2 leading-relaxed">
              Protecting agency margins and delivery timelines by turning ad-hoc scope drift into client-approved change orders.
            </p>
          </div>

          {/* Product Links */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-ink">
              Product
            </h3>
            <ul className="text-xs">
              <li>
                <a href="#how-it-works" className="inline-flex min-h-8 items-center transition-colors hover:text-ink hover:underline underline-offset-4">
                  How It Works
                </a>
              </li>
              <li>
                <a href="#workflow-example" className="inline-flex min-h-8 items-center transition-colors hover:text-ink hover:underline underline-offset-4">
                  Approval Example
                </a>
              </li>
              <li>
                <a href="#benefits" className="inline-flex min-h-8 items-center transition-colors hover:text-ink hover:underline underline-offset-4">
                  Core Benefits
                </a>
              </li>
              <li>
                <a href="#pricing" className="inline-flex min-h-8 items-center transition-colors hover:text-ink hover:underline underline-offset-4">
                  Pricing Plans
                </a>
              </li>
              <li>
                <a href="#faq" className="inline-flex min-h-8 items-center transition-colors hover:text-ink hover:underline underline-offset-4">
                  FAQ
                </a>
              </li>
            </ul>
          </div>

          {/* Account & App Links */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-ink">
              Platform
            </h3>
            <ul className="text-xs">
              <li>
                <Link href="/signup" className="inline-flex min-h-8 items-center transition-colors hover:text-ink hover:underline underline-offset-4">
                  Create Workspace
                </Link>
              </li>
              <li>
                <Link href="/login" className="inline-flex min-h-8 items-center transition-colors hover:text-ink hover:underline underline-offset-4">
                  Sign In to Dashboard
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="inline-flex min-h-8 items-center transition-colors hover:text-ink hover:underline underline-offset-4">
                  Agency Dashboard
                </Link>
              </li>
              <li>
                <Link href="/projects" className="inline-flex min-h-8 items-center transition-colors hover:text-ink hover:underline underline-offset-4">
                  Projects Overview
                </Link>
              </li>
            </ul>
          </div>

          {/* Security & Governance */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-ink">
              Security & Privacy
            </h3>
            <ul className="space-y-2 text-xs text-ink-2">
              <li>• Row-Level Security (RLS) Default Deny</li>
              <li>• Cryptographic 14-Day Bearer Tokens</li>
              <li>• Integer-Precision Financial Math</li>
              <li>• Zero Client Passwords Stored</li>
              <li>• Salted IP Hashes (No full IPs logged)</li>
            </ul>
          </div>
        </div>

        {/* Disclaimer & Copyright */}
        <div className="pt-8 border-t border-line text-xs text-ink-2 space-y-2 sm:flex sm:items-center sm:justify-between sm:space-y-0">
          <p>
            © {new Date().getFullYear()} ScopeGuard. Built for software agencies, dev shops, and consulting studios.
          </p>
          <p className="text-xs text-ink-2">
            Launch Preview Notice: Payments are not connected. All features are free during initial release.
          </p>
        </div>
      </div>
    </footer>
  );
}
