"use client";

import React, { useState } from "react";
import { Plus } from "lucide-react";

export function LandingFAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      q: "Do our clients need to create an account or log in to approve changes?",
      a: "No. Clients access their specific proposal via a cryptographically secure 14-day bearer token link. They can open it on any mobile or desktop browser, review the scope, cost, and deadline impact, and authorize the proposal with their name in under 30 seconds. Zero client onboarding friction.",
    },
    {
      q: "How does ScopeGuard calculate financial impact and deadlines?",
      a: "Monetary values are stored strictly as integer minor units (e.g., paise for INR, cents for USD) and calculated with deterministic half-up rounding. Project budgets and revised deadlines roll up exclusively from immutable approved version snapshots, ensuring that draft changes never distort reporting.",
    },
    {
      q: "What happens if a client wants adjustments to a pending proposal?",
      a: "Your agency team can click 'Revise'. Revising immediately revokes the active approval token so the obsolete link can no longer be decided upon. The proposal returns to draft mode, allowing you to edit hours or deliverables, and republishes as an immutable Version N+1 with a fresh token.",
    },
    {
      q: "Can clients ever see our internal agency notes or margin calculations?",
      a: "Never. Internal notes are protected by strict application and database access controls. When a proposal is published, the snapshot payload completely strips private notes, ensuring only client-relevant titles, descriptions, costs, and timeline deltas are visible.",
    },
    {
      q: "Does ScopeGuard replace Jira, Linear, or our invoicing software?",
      a: "No. ScopeGuard is purposefully focused on scope change authorization and contract baseline protection. You continue using Jira or Linear for day-to-day sprint tracking, and QuickBooks, Xero, or Stripe for final accounting invoices. ScopeGuard provides the client sign-off paper trail that validates your invoices.",
    },
    {
      q: "How does ScopeGuard handle multi-currency projects in one workspace?",
      a: "In accordance with accounting standards, ScopeGuard never combines or sums monetary values across different currencies without an exchange rate engine. Your dashboard and project rollups display approved totals grouped strictly by currency (e.g., USD, EUR, INR, GBP).",
    },
  ];

  return (
    <section id="faq" className="scroll-mt-20 bg-canvas py-16 sm:py-24">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div>
          <h2 className="headline text-3xl text-ink">Common Questions & Answers</h2>
          <p className="mt-4 text-sm text-ink-3">
            Everything you need to know about ScopeGuard approval workflows, security boundaries, and accounting rules.
          </p>
        </div>

        {/* Accordion List */}
        <div className="space-y-1.5">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;

            return (
              <div key={faq.q} className="rounded-2xl bg-face px-5 py-4 sm:px-6">
                <h3>
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="flex min-h-9 w-full items-center justify-between gap-4 rounded-lg text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                    aria-expanded={isOpen}
                  >
                    <span className="text-sm font-medium text-ink sm:text-base">{faq.q}</span>
                    <Plus
                      aria-hidden="true"
                      className={`h-5 w-5 shrink-0 text-ink-3 transition-transform duration-200 ease-out ${isOpen ? "rotate-45" : ""}`}
                    />
                  </button>
                </h3>

                {isOpen && <p className="enter mt-3 pr-8 text-sm leading-relaxed text-ink-2">{faq.a}</p>}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
