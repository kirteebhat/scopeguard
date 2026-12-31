"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Plus } from "lucide-react";
import { DURATION, EASE_OUT } from "@/lib/motion";

export function LandingFAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const reducedMotion = useReducedMotion();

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
    <section id="faq" aria-labelledby="faq-heading" className="scroll-mt-16 bg-canvas py-20 sm:py-28">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <h2 id="faq-heading" className="headline text-3xl text-ink sm:text-[2.75rem]">
              Common Questions & Answers
            </h2>
            <p className="mt-4 text-base leading-relaxed text-ink-2">
              Everything you need to know about ScopeGuard approval workflows, security boundaries, and accounting rules.
            </p>
          </div>
        </div>

        {/* Accordion List */}
        <div className="border-b border-line lg:col-span-8">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;

            return (
              <div key={faq.q} className="border-t border-line">
                <h3>
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="group flex min-h-16 w-full items-center justify-between gap-6 py-4 text-left transition-colors hover:bg-surface-2/50 active:bg-surface-2"
                    aria-expanded={isOpen}
                  >
                    <span className="font-display text-base font-semibold text-ink transition-transform duration-300 ease-out group-hover:translate-x-1 sm:text-lg">
                      {faq.q}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md border transition-colors duration-300 ${
                        isOpen ? "border-brand bg-brand text-on-brand" : "border-line text-ink-2"
                      }`}
                    >
                      <Plus className={`h-4 w-4 transition-transform duration-300 ease-out ${isOpen ? "rotate-45" : ""}`} />
                    </span>
                  </button>
                </h3>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: reducedMotion ? 0 : DURATION.ui, ease: EASE_OUT }}
                      className="overflow-hidden"
                    >
                      <p className="max-w-2xl pb-6 pr-4 text-sm leading-relaxed text-ink-2 sm:text-base">{faq.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
