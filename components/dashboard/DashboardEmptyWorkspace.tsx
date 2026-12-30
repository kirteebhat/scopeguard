import React from "react";
import { ArrowRight, Plus } from "lucide-react";
import { ButtonLink } from "@/components/ui/ButtonLink";

const steps = [
  {
    step: 1,
    title: "Create your first project baseline",
    description: "Define the client contract budget, currency, billing rate, and agreed deadline.",
    actionLabel: "Create Project",
    href: "/projects/new",
  },
  {
    step: 2,
    title: "Add statement-of-work deliverables",
    description: "Record the core agreed deliverables so scope creep can be flagged instantly.",
    actionLabel: "View Projects",
    href: "/projects",
  },
  {
    step: 3,
    title: "Draft and publish a change request",
    description: "When scope expands, calculate cost and deadline impact, then share an approval link.",
    actionLabel: "Draft Change",
    href: "/projects",
  },
];

export function DashboardEmptyWorkspace() {
  return (
    <div className="space-y-5">
      <section className="enter rounded-3xl bg-deep p-7 text-on-deep shadow-lift sm:p-12">
        <h2 className="max-w-xl text-3xl font-extrabold leading-tight tracking-[-0.03em] sm:text-4xl">
          Welcome to ScopeGuard
        </h2>
        <p className="mt-3 max-w-xl text-base leading-relaxed text-on-deep-2">
          Protect your agency from unbilled scope creep. Start by recording what a client has agreed
          to, then send approval links for anything added on top.
        </p>
        <ButtonLink
          href="/projects/new"
          size="lg"
          className="mt-6"
          id="emptyStateCreateProjectButton"
          leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
        >
          Create your first project
        </ButtonLink>
      </section>

      <section aria-labelledby="getting-started-heading" className="panel overflow-hidden">
        <div className="flex items-baseline justify-between gap-3 border-b border-divider p-5 sm:px-6">
          <h2 id="getting-started-heading" className="text-lg font-bold tracking-tight text-ink">
            Getting Started Checklist
          </h2>
          <span className="text-sm text-ink-2">0 of 3 completed</span>
        </div>
        {/* A real sequence, so it is numbered. */}
        <ol className="divide-y divide-divider">
          {steps.map((item) => (
            <li key={item.step} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:px-6">
              <span
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line-strong font-display text-sm font-bold text-ink"
              >
                {item.step}
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="text-base font-bold text-ink">{item.title}</h3>
                <p className="text-sm text-ink-2">{item.description}</p>
              </div>
              <ButtonLink
                href={item.href}
                variant={item.step === 1 ? "primary" : "outline"}
                size="sm"
                rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
              >
                {item.actionLabel}
              </ButtonLink>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
