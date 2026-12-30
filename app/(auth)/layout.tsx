import React from "react";
import { Brand } from "@/components/layout/Brand";
import { ThemeSwitcher } from "@/components/theme/ThemeSwitcher";

const STEPS = [
  "Record the agreed budget, deadline, and deliverables.",
  "Price a change and send your client a private approval link.",
  "Project totals update only when the client approves.",
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-canvas lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="hidden bg-deep p-12 text-on-deep lg:flex lg:flex-col lg:justify-between xl:p-16">
        <Brand className="self-start text-on-deep" />

        <div className="max-w-lg py-12">
          <p className="font-display text-4xl font-extrabold leading-[1.1] tracking-tight xl:text-5xl">
            Agree the change before you build it.
          </p>
          <ol className="mt-10 space-y-5">
            {STEPS.map((step, index) => (
              <li key={step} className="flex gap-4 border-t border-on-deep/15 pt-5">
                <span aria-hidden="true" className="font-display text-lg font-extrabold tabular-nums">
                  {index + 1}
                </span>
                <span className="text-on-deep-2">{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <p className="text-sm text-on-deep-2">Client-approved change orders & budget protection</p>
      </div>

      <div className="flex min-h-screen flex-col px-4 py-4 sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <Brand className="text-ink lg:invisible" />
          <ThemeSwitcher className="shrink-0" />
        </div>

        <main className="flex flex-1 items-center justify-center py-8">
          <div className="w-full max-w-md">
            <div className="panel px-6 py-8 shadow-lift sm:px-10">{children}</div>
          </div>
        </main>
      </div>
    </div>
  );
}
