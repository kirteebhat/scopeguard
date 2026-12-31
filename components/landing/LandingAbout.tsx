import React from "react";
import { ArrowRight } from "lucide-react";
import { Chip } from "@/components/marketing/Chip";
import { Reveal } from "@/components/marketing/Reveal";

const HISTORY = [
  { label: "Version 1 sent to the client", tone: "bg-on-deep/30" },
  { label: "Client asks for changes", tone: "bg-sun" },
  { label: "Version 2 approved by name", tone: "bg-mint" },
];

export function LandingAbout() {
  return (
    <section aria-label="About ScopeGuard" className="bg-canvas py-14 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <Reveal className="panel grid overflow-hidden md:grid-cols-2">
          <div className="m-0.5 flex min-h-[20rem] flex-col justify-between gap-8 rounded-2xl bg-deep p-6 text-on-deep sm:p-8">
            <Chip onDeep>About ScopeGuard</Chip>

            {/* An example of one change request's history. */}
            <ol aria-label="Example history of a change request" className="reveal-late space-y-4 border-l border-on-deep/20 pl-5">
              {HISTORY.map((step) => (
                <li key={step.label} className="relative text-sm text-on-deep-2">
                  <span aria-hidden="true" className={`absolute -left-[25px] top-1 h-2.5 w-2.5 rounded-full ${step.tone}`} />
                  {step.label}
                </li>
              ))}
            </ol>

            <h2 className="headline text-2xl text-on-deep">Your paper trail for every change</h2>
          </div>

          <div className="flex flex-col justify-between gap-10 p-6 sm:p-8">
            <div className="space-y-3">
              <p className="text-sm leading-relaxed text-ink">
                Each request a client makes becomes a written proposal with a price, a date and their decision. Nothing is left to memory or a chat thread.
              </p>
              <a
                href="#how-it-works"
                className="group inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-brand-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                See the four steps
                <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </a>
            </div>
            <p className="reveal-late text-xl leading-snug text-accent sm:text-2xl">
              The rule is simple: no extra work without a recorded yes.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
