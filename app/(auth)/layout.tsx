import React from "react";
import { CheckCircle2, FileText, History, IndianRupee, Link2, Send } from "lucide-react";
import { Brand } from "@/components/layout/Brand";
import { ThemeSwitcher } from "@/components/theme/ThemeSwitcher";
import { OrbitField, type OrbitIcon } from "@/components/marketing/OrbitField";

const STEPS = [
  "Record the agreed budget, deadline, and deliverables.",
  "Price a change and send your client a private approval link.",
  "Project totals update only when the client approves.",
];

const ORBIT: OrbitIcon[] = [
  { icon: FileText, x: 10, y: 14 },
  { icon: Send, x: 50, y: 6, tone: "mint" },
  { icon: Link2, x: 90, y: 16 },
  { icon: IndianRupee, x: 92, y: 82, tone: "sun" },
  { icon: CheckCircle2, x: 50, y: 94, tone: "mint" },
  { icon: History, x: 8, y: 84 },
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-canvas lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <aside aria-label="About ScopeGuard" className="hidden p-3 lg:flex lg:flex-col">
        <div className="panel-deep flex flex-1 flex-col justify-between gap-8 overflow-hidden p-10 xl:p-14">
          <Brand onDeep className="self-start text-on-deep" />

          <div>
            <p className="headline max-w-md text-4xl xl:text-5xl">Agree the change before you build it</p>

            <OrbitField icons={ORBIT} loop={false} className="mt-8 max-w-lg py-12">
              <ol className="relative mx-auto max-w-xs space-y-1.5">
                {STEPS.map((step, index) => (
                  <li
                    key={step}
                    className="enter flex gap-3 rounded-2xl bg-deep-2 p-4 text-sm text-on-deep-2"
                    style={{ "--i": index * 3 } as React.CSSProperties}
                  >
                    <span className="tabular-nums text-on-deep">{index + 1}</span>
                    {step}
                  </li>
                ))}
              </ol>
            </OrbitField>
          </div>

          <p className="text-sm text-on-deep-2">Client-approved change orders & budget protection</p>
        </div>
      </aside>

      <div className="flex min-h-screen flex-col px-4 py-4 sm:px-6">
        <header className="flex items-center justify-between gap-3">
          <Brand className="text-ink lg:invisible" />
          <ThemeSwitcher className="shrink-0" />
        </header>

        <main className="flex flex-1 items-center justify-center py-8">
          <div className="w-full max-w-md">
            <div className="panel px-5 py-8 sm:px-10">{children}</div>
          </div>
        </main>
      </div>
    </div>
  );
}
