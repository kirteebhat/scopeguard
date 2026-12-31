import React from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, CalendarClock, CheckCircle2, Clock, FileEdit } from "lucide-react";
import type { WorkspaceRecords } from "@/lib/data/overview";
import { formatMinorToCurrency } from "@/lib/domain/money";
import type { AttentionItem } from "@/lib/domain/overview";
import { cn } from "@/lib/utils";

const LIMIT = 5;
/** More unsent drafts than this are counted in one row instead of listed. */
const DRAFTS_LISTED = 2;
const days = (count: number) => `${count} ${count === 1 ? "day" : "days"}`;
const shortDate = (date: string) =>
  new Date(`${date.slice(0, 10)}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });

interface Row {
  key: string;
  href: string;
  title: string;
  /** Which project, and the date or amount that matters. */
  context: string;
  status: string;
  action: string;
  tone: "late" | "waiting" | "soon" | "draft";
}

const TONES = {
  late: { icon: AlertTriangle, bar: "bg-danger", chip: "bg-danger-soft text-danger-ink" },
  waiting: { icon: Clock, bar: "bg-warning", chip: "bg-warning-soft text-warning-ink" },
  soon: { icon: CalendarClock, bar: "bg-brand", chip: "bg-brand-soft text-brand-ink" },
  draft: { icon: FileEdit, bar: "bg-line-strong", chip: "bg-surface-2 text-ink-2" },
} as const;

/** Turns the ordered attention items into rows that say what, where, since when and what to do. */
function rowsFor(items: AttentionItem[], records: WorkspaceRecords, canSend: boolean): Row[] {
  const projects = new Map(records.projects.map((project) => [project.id, project]));
  const requests = new Map(records.changeRequests.map((request) => [request.id, request]));

  return items.flatMap((item): Row[] => {
    if (item.kind === "approval") {
      const request = requests.get(item.id);
      return [
        {
          key: `approval-${item.id}`,
          href: `/changes/${item.id}`,
          title: item.title,
          context: [
            item.projectName,
            request && formatMinorToCurrency(request.costMinor, request.currency),
            item.days === 0 ? "sent today" : `sent ${days(item.days)} ago`,
          ]
            .filter(Boolean)
            .join(", "),
          status: "With the client",
          action: "Follow up",
          tone: "waiting",
        },
      ];
    }
    if (item.kind === "drafts") {
      if (item.count > DRAFTS_LISTED) {
        return [
          {
            key: "drafts",
            href: "/change-requests?status=draft",
            title: `${item.count} drafts not sent yet`,
            context: "The client cannot decide on a change until it is sent.",
            status: "Drafts",
            action: canSend ? "Review and send" : "Open drafts",
            tone: "draft",
          },
        ];
      }
      return records.changeRequests
        .filter((request) => request.status === "draft")
        .map((request) => ({
          key: `draft-${request.id}`,
          href: `/changes/${request.id}`,
          title: request.title,
          context: `${request.projectName}, ${formatMinorToCurrency(request.costMinor, request.currency)}`,
          status: "Draft, not sent",
          action: canSend ? "Finish and send" : "Open draft",
          tone: "draft" as const,
        }));
    }
    const project = projects.get(item.id);
    const late = item.kind === "overdue";
    return [
      {
        key: `${item.kind}-${item.id}`,
        href: `/projects/${item.id}`,
        title: item.title,
        context: [
          item.clientName,
          project && `deadline ${shortDate(project.revisedDeadline)}`,
          late ? `${days(item.days)} ago` : item.days === 0 ? "due today" : `in ${days(item.days)}`,
        ]
          .filter(Boolean)
          .join(", "),
        status: late ? "Past deadline" : "Due soon",
        action: "Review project",
        tone: late ? "late" : "soon",
      },
    ];
  });
}

export function AttentionCenter({
  items,
  records,
  canSend,
}: {
  items: AttentionItem[];
  records: WorkspaceRecords;
  /** Owners and managers can send proposals to clients. */
  canSend: boolean;
}) {
  const rows = rowsFor(items, records, canSend);
  const [first, ...rest] = rows.slice(0, LIMIT);
  const hidden = rows.length - Math.min(rows.length, LIMIT);

  return (
    <section aria-labelledby="attention-heading" className="panel flex h-full flex-col overflow-hidden">
      <div className="flex items-baseline justify-between gap-3 px-5 pt-5 sm:px-6">
        <h2 id="attention-heading" className="headline text-xl text-ink">
          Needs attention
        </h2>
        {rows.length > 0 && (
          <span className="text-sm tabular-nums text-ink-3">
            {rows.length} {rows.length === 1 ? "item" : "items"}
          </span>
        )}
      </div>

      {!first ? (
        <div className="flex flex-1 flex-col items-center justify-center px-5 py-12 text-center">
          <CheckCircle2 aria-hidden="true" className="h-8 w-8 text-success" />
          <p className="mt-3 text-base font-semibold text-ink">Nothing is waiting on you</p>
          <p className="mt-1 text-sm text-ink-2">No late projects, open proposals or unsent drafts.</p>
        </div>
      ) : (
        <>
          <Priority row={first} />
          <ul className="divide-y divide-divider border-t border-divider">
            {rest.map((row, index) => (
              <li key={row.key} className="enter intro" style={{ "--i": index + 2 } as React.CSSProperties}>
                <Item row={row} />
              </li>
            ))}
          </ul>
        </>
      )}

      {hidden > 0 && (
        <p className="mt-auto border-t border-divider px-5 py-3 text-sm text-ink-2 sm:px-6">
          {hidden} more. See{" "}
          <Link href="/change-requests" className="font-semibold text-brand-ink underline underline-offset-4">
            change requests
          </Link>{" "}
          and{" "}
          <Link href="/projects" className="font-semibold text-brand-ink underline underline-offset-4">
            projects
          </Link>
          .
        </p>
      )}
    </section>
  );
}

/** The one to start with, given more room. */
function Priority({ row }: { row: Row }) {
  const tone = TONES[row.tone];
  const Icon = tone.icon;

  return (
    <div className="enter intro p-5 sm:px-6" style={{ "--i": 1 } as React.CSSProperties}>
      <div className="relative rounded-xl border border-line bg-surface p-4 pl-5">
        <span aria-hidden="true" className={cn("absolute inset-y-3 left-0 w-1 rounded-r-full", tone.bar)} />
        <p className={cn("inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-semibold", tone.chip)}>
          <Icon aria-hidden="true" className="h-3.5 w-3.5" />
          Start here: {row.status.toLowerCase()}
        </p>
        <p className="mt-2 break-words text-base font-semibold text-ink sm:text-lg">{row.title}</p>
        <p className="mt-1 text-sm text-ink-2">{row.context}</p>
        <Link
          href={row.href}
          className="group mt-3 inline-flex min-h-10 items-center gap-2 rounded-lg bg-ink px-4 text-sm font-semibold text-canvas transition-transform duration-150 ease-out active:translate-y-px"
        >
          {row.action}
          <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform duration-200 ease-out group-hover:translate-x-1" />
        </Link>
      </div>
    </div>
  );
}

function Item({ row }: { row: Row }) {
  const tone = TONES[row.tone];
  const Icon = tone.icon;

  return (
    <Link
      href={row.href}
      className="group flex items-center gap-3 px-5 py-3 transition-colors hover:bg-surface-2/60 focus-visible:-outline-offset-2 sm:px-6"
    >
      <span aria-hidden="true" className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg", tone.chip)}>
        <Icon className="h-4 w-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold text-ink">{row.title}</span>
        <span className="block text-xs text-ink-3">
          <span className="font-medium text-ink-2">{row.status}.</span> {row.context}
        </span>
      </span>
      <span className="hidden shrink-0 text-xs font-semibold text-brand-ink sm:block">{row.action}</span>
      <ArrowRight
        aria-hidden="true"
        className="h-4 w-4 shrink-0 text-faint transition-transform duration-200 ease-out group-hover:translate-x-1 group-hover:text-brand"
      />
    </Link>
  );
}
