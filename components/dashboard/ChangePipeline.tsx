import React from "react";
import Link from "next/link";
import { Ban, CheckCircle2, FileEdit, Send, XCircle } from "lucide-react";
import type { WorkspaceChangeRequest } from "@/lib/data/overview";
import type { ChangeRequestStatus } from "@/lib/domain/stateMachine";
import { cn } from "@/lib/utils";

const PATH: Array<{ status: ChangeRequestStatus; label: string; note: string; icon: typeof Send; dot: string }> = [
  { status: "draft", label: "Draft", note: "Being priced", icon: FileEdit, dot: "bg-surface-2 text-ink-2" },
  { status: "pending_approval", label: "With client", note: "Waiting for a signature", icon: Send, dot: "bg-warning-soft text-warning-ink" },
  { status: "approved", label: "Signed", note: "Approved and on record", icon: CheckCircle2, dot: "bg-success-soft text-success-ink" },
];

const ENDED: Array<{ status: ChangeRequestStatus; label: string; icon: typeof Ban }> = [
  { status: "rejected", label: "Rejected", icon: XCircle },
  { status: "withdrawn", label: "Withdrawn", icon: Ban },
];

/** Where every change request stands on its way to a signature. Each stage opens its list. */
export function ChangePipeline({ requests }: { requests: WorkspaceChangeRequest[] }) {
  const count = (status: ChangeRequestStatus) => requests.filter((request) => request.status === status).length;
  const total = requests.length;

  return (
    <section aria-labelledby="pipeline-heading" className="panel flex h-full flex-col p-5 sm:p-6">
      <h2 id="pipeline-heading" className="headline text-xl text-ink">
        From request to signature
      </h2>
      <p className="mt-1 text-sm text-ink-2">
        {total === 0
          ? "No change requests yet."
          : `${total} change ${total === 1 ? "request" : "requests"} so far.`}
      </p>

      <ol className="relative mt-5 space-y-1">
        {/* The line each request travels. */}
        <span aria-hidden="true" className="absolute bottom-8 left-[1.6rem] top-8 w-px bg-line" />
        {PATH.map((stage, index) => {
          const value = count(stage.status);
          const Icon = stage.icon;
          return (
            <li key={stage.status} className="enter intro relative" style={{ "--i": index + 2 } as React.CSSProperties}>
              <Link
                href={`/change-requests?status=${stage.status}`}
                className="group flex items-center gap-3 rounded-xl p-2.5 transition-colors hover:bg-surface-2/70"
              >
                <span aria-hidden="true" className={cn("relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg", stage.dot)}>
                  <Icon className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-ink">{stage.label}</span>
                  <span className="block text-xs text-ink-3">{stage.note}</span>
                </span>
                <span className="font-display text-2xl font-semibold tabular-nums text-ink transition-transform duration-200 ease-out group-hover:-translate-x-1">
                  {value}
                </span>
              </Link>
            </li>
          );
        })}
      </ol>

      <ul className="mt-auto grid grid-cols-2 gap-3 border-t border-divider pt-4">
        {ENDED.map((stage) => {
          const Icon = stage.icon;
          return (
            <li key={stage.status}>
              <Link
                href={`/change-requests?status=${stage.status}`}
                className="flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm text-ink-2 transition-colors hover:bg-surface-2/70 hover:text-ink"
              >
                <Icon aria-hidden="true" className="h-4 w-4 text-ink-3" />
                {stage.label}
                <span className="ml-auto font-semibold tabular-nums text-ink">{count(stage.status)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
