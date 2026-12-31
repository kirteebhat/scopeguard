import React from "react";
import Link from "next/link";
import { AlertTriangle, CalendarClock, CheckCircle2, ChevronRight, Clock, FileEdit } from "lucide-react";
import type { AttentionItem } from "@/lib/domain/overview";
import { cn } from "@/lib/utils";

const LIMIT = 6;

const days = (count: number) => `${count} ${count === 1 ? "day" : "days"}`;

function describe(item: AttentionItem) {
  switch (item.kind) {
    case "overdue":
      return {
        href: `/projects/${item.id}`,
        title: item.title,
        detail: `Deadline passed ${days(item.days)} ago`,
        icon: AlertTriangle,
        chip: "bg-danger-soft text-danger-ink",
      };
    case "approval":
      return {
        href: `/changes/${item.id}`,
        title: item.title,
        detail: `${item.days === 0 ? "Sent to the client today" : `With the client for ${days(item.days)}`}, on ${item.projectName}`,
        icon: Clock,
        chip: "bg-warning-soft text-warning-ink",
      };
    case "due_soon":
      return {
        href: `/projects/${item.id}`,
        title: item.title,
        detail: item.days === 0 ? "Due today" : `Due in ${days(item.days)}`,
        icon: CalendarClock,
        chip: "bg-brand-soft text-brand-ink",
      };
    case "drafts":
      return {
        href: "/change-requests?status=draft",
        title: `${item.count} ${item.count === 1 ? "draft" : "drafts"} not sent yet`,
        detail: "Send them so the client can decide",
        icon: FileEdit,
        chip: "bg-surface-2 text-ink-2",
      };
  }
}

export function AttentionPanel({ items }: { items: AttentionItem[] }) {
  const shown = items.slice(0, LIMIT);
  const hidden = items.length - shown.length;

  return (
    <section aria-labelledby="attention-heading" className="panel flex h-full flex-col overflow-hidden">
      <div className="flex items-baseline justify-between gap-3 border-b border-warning/25 bg-warning-soft px-5 py-4">
        <h2 id="attention-heading" className="headline text-lg text-ink">
          Needs attention
        </h2>
        {items.length > 0 && (
          <span className="text-sm font-semibold tabular-nums text-ink-2">
            {items.length} {items.length === 1 ? "item" : "items"}
          </span>
        )}
      </div>

      {items.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center px-5 py-10 text-center">
          <CheckCircle2 aria-hidden="true" className="h-7 w-7 text-success" />
          <p className="mt-2 text-sm font-semibold text-ink">Nothing is waiting on you</p>
          <p className="mt-0.5 text-sm text-ink-2">No late projects, open proposals or unsent drafts.</p>
        </div>
      ) : (
        <ul className="divide-y divide-divider">
          {shown.map((item) => {
            const row = describe(item);
            const Icon = row.icon;
            return (
              <li key={`${item.kind}-${item.id}`}>
                <Link
                  href={row.href}
                  className="group flex items-center gap-3 px-5 py-3 transition-colors hover:bg-surface-2/50 focus-visible:-outline-offset-2"
                >
                  <span aria-hidden="true" className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg", row.chip)}>
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-ink">{row.title}</span>
                    <span className="block text-xs text-ink-2">{row.detail}</span>
                  </span>
                  <ChevronRight
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-faint transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-hover:text-brand"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      {hidden > 0 && (
        <p className="mt-auto border-t border-divider px-5 py-3 text-xs text-ink-2">
          {hidden} more. See{" "}
          <Link href="/change-requests" className="font-semibold text-brand-ink underline underline-offset-2">
            change requests
          </Link>{" "}
          and{" "}
          <Link href="/projects" className="font-semibold text-brand-ink underline underline-offset-2">
            projects
          </Link>
          .
        </p>
      )}
    </section>
  );
}
