import React from "react";
import { Reveal } from "@/components/marketing/Reveal";

const BENEFITS = [
  {
    title: "Zero Client Friction",
    description:
      "Clients review and authorize change proposals on any mobile browser without creating an account, remembering a password, or downloading an app.",
  },
  {
    title: "Immutable Audit Snapshots",
    description:
      "Approved proposals are permanently frozen into immutable database snapshots. Scope specifications, costs, and deadlines cannot be altered retroactively.",
  },
  {
    title: "Integer-Precision Financial Math",
    description:
      "Monetary values are stored exclusively as integer minor units (paise/cents) with deterministic half-up rounding, eliminating floating-point rounding errors.",
  },
  {
    title: "Multi-Currency Segregation",
    description:
      "In accordance with sound accounting principles, amounts in USD, EUR, INR, and GBP are aggregated and displayed strictly grouped by currency, never summed across exchange rates.",
  },
  {
    title: "Strict Boundary Isolation",
    description:
      "Private agency notes, margin calculations, and internal discussions are completely isolated and stripped before generating client-facing proposal payloads.",
  },
  {
    title: "Atomic Concurrency Locking",
    description:
      "Database-level atomic row locking prevents race conditions and accidental duplicate decisions if a client double-clicks or opens multiple browser tabs.",
  },
];

/** A ruled index rather than a wall of cards: heading on the left, one line per guarantee. */
export function LandingBenefits() {
  return (
    <section id="benefits" aria-labelledby="benefits-heading" className="scroll-mt-16 bg-canvas py-20 sm:py-28">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <h2 id="benefits-heading" className="headline text-3xl text-ink sm:text-[2.75rem]">
              Built for Real Agency Workflows
            </h2>
            <p className="mt-4 text-base leading-relaxed text-ink-2">
              Engineered with strict security boundaries, financial precision, and zero fluff to keep your client
              relationships transparent and professional.
            </p>
          </div>
        </div>

        <ul className="border-b border-line lg:col-span-8">
          {BENEFITS.map(({ title, description }, index) => (
            <Reveal as="li" key={title} delay={(index % 2) * 80} className="group relative border-t border-line">
              {/* The rule draws across the row being read. */}
              <span
                aria-hidden="true"
                className="absolute inset-x-0 -top-px h-0.5 origin-left scale-x-0 bg-brand transition-transform duration-500 ease-out group-hover:scale-x-100"
              />
              <div className="grid gap-2 py-6 transition-colors duration-300 group-hover:bg-surface-2/50 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:gap-8 sm:py-8">
                <h3 className="font-display text-xl font-semibold leading-snug text-ink transition-transform duration-300 ease-out group-hover:translate-x-1">
                  {title}
                </h3>
                <p className="text-sm leading-relaxed text-ink-2">{description}</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
