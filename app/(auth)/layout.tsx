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
      <aside aria-label="About ScopeGuard" className="hidden p-3 lg:flex lg:flex-col">
        <div className="on-stage stage flex flex-1 flex-col justify-between gap-10 rounded-2xl p-10 xl:p-14">
          <Brand onDeep className="self-start text-ink" />

          <div>
            <p className="headline max-w-md text-4xl text-ink xl:text-5xl">
              Agree the Change Before You Build It
            </p>

            <ol className="relative mt-10 max-w-md">
              <span aria-hidden="true" className="grow-y absolute bottom-3 left-[11px] top-3 w-0.5 origin-top bg-line" />
              {STEPS.map((step, index) => (
                <li
                  key={step}
                  className="rise relative flex gap-4 py-3 text-sm leading-relaxed text-ink-2"
                  style={{ "--d": `${150 + index * 140}ms` } as React.CSSProperties}
                >
                  <span className="relative flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-brand text-xs font-semibold tabular-nums text-on-brand">
                    {index + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </div>

          <p className="text-sm text-ink-3">Client-approved change orders & budget protection</p>
        </div>
      </aside>

      <div className="flex min-h-screen flex-col px-4 py-4 sm:px-6">
        <header className="flex items-center justify-between gap-3">
          <Brand className="text-ink lg:invisible" />
          <ThemeSwitcher className="shrink-0" />
        </header>

        <main className="flex flex-1 items-center justify-center py-8">
          <div className="w-full max-w-md">
            <div className="panel rise px-5 py-8 sm:px-10">{children}</div>
          </div>
        </main>
      </div>
    </div>
  );
}
