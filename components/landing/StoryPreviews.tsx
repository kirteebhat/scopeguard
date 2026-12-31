import React from "react";
import { Check, Link2, Lock } from "lucide-react";
import { cn } from "@/lib/utils";

/** The pictures beside the story. Every figure and name is sample data. */
export type PreviewKey = "baseline" | "deliverables" | "draft" | "link" | "approve" | "history";

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;

function Frame({ title, status, children }: { title: string; status: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-5 shadow-pop sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-divider pb-3">
        <p className="font-display text-base font-semibold text-ink">{title}</p>
        <span className="rounded-md border border-line px-2 py-0.5 text-xs text-ink-2">{status}</span>
      </div>
      <div className="pt-4">{children}</div>
      <p className="mt-4 text-xs text-ink-3">Illustrative example</p>
    </div>
  );
}

function Rows({ rows }: { rows: [string, React.ReactNode][] }) {
  return (
    <dl className="space-y-2.5 text-sm">
      {rows.map(([term, value], index) => (
        <div key={term} className="rise flex items-baseline justify-between gap-4" style={delay(index * 60)}>
          <dt className="text-ink-3">{term}</dt>
          <dd className="text-right font-medium tabular-nums text-ink">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Baseline() {
  return (
    <Frame title="Cloud Logistics Platform" status="Active">
      <Rows
        rows={[
          ["Contract budget", "₹500,000.00"],
          ["Delivery date", "15 Nov 2026"],
          ["Hourly rate", "₹2,500.00"],
          ["Deliverables", "4 agreed"],
        ]}
      />
      <div aria-hidden="true" className="mt-5 h-3 rounded-sm bg-surface-2">
        <div className="grow-x h-full w-[82%] rounded-sm bg-chart-baseline" />
      </div>
      <p className="mt-1.5 text-xs text-ink-3">The agreed line. Everything else is measured from it.</p>
    </Frame>
  );
}

const DELIVERABLES = [
  { name: "Warehouse dashboard", status: "Completed", tone: "bg-success-soft text-success-ink" },
  { name: "Checkout and invoicing", status: "In progress", tone: "bg-surface-2 text-ink" },
  { name: "Driver mobile view", status: "Pending", tone: "border border-line text-ink-2" },
  { name: "Reporting export", status: "Pending", tone: "border border-line text-ink-2" },
];

function Deliverables() {
  return (
    <Frame title="Deliverables" status="4 agreed">
      <ul className="space-y-2">
        {DELIVERABLES.map((item, index) => (
          <li key={item.name} className="rise flex items-center justify-between gap-3 rounded-lg border border-line px-3 py-2.5 text-sm" style={delay(index * 70)}>
            <span className="text-ink">{item.name}</span>
            <span className={cn("shrink-0 rounded-md px-2 py-0.5 text-xs font-medium", item.tone)}>{item.status}</span>
          </li>
        ))}
        <li className="rise flex items-center justify-between gap-3 rounded-lg border border-dashed border-accent px-3 py-2.5 text-sm" style={delay(420)}>
          <span className="text-ink">Gift cards at checkout</span>
          <span className="shrink-0 text-xs font-medium text-accent">Not on the list</span>
        </li>
      </ul>
    </Frame>
  );
}

function Draft() {
  return (
    <Frame title="Payment gateway" status="Draft">
      <Rows
        rows={[
          ["20.0 hours at ₹2,500.00", "₹50,000.00"],
          ["Delivery date", "15 Nov → 30 Nov"],
          ["Contract total", "₹550,000.00"],
        ]}
      />
      <div className="rise mt-4 flex gap-2 rounded-lg bg-warning-soft p-3 text-xs text-warning-ink" style={delay(240)}>
        <Lock aria-hidden="true" className="h-4 w-4 shrink-0" />
        <p>Private note: subcontractor cost ₹30,000. Only your team sees this.</p>
      </div>
    </Frame>
  );
}

function ApprovalLink() {
  return (
    <Frame title="Payment gateway" status="Waiting for the client">
      <div className="rise flex items-center gap-2 rounded-lg border border-line-strong bg-surface-2 px-3 py-2.5 text-sm text-ink-2">
        <Link2 aria-hidden="true" className="h-4 w-4 shrink-0" />
        <span className="truncate font-mono">scopeguard.app/approve/••••••••</span>
      </div>
      <div className="mt-4">
        <Rows
          rows={[
            ["Snapshot", "Version 1, frozen"],
            ["Link works for", "14 days"],
            ["Client account", "Not needed"],
          ]}
        />
      </div>
    </Frame>
  );
}

function Approve() {
  return (
    <Frame title="What your client sees" status="Mobile page">
      <div className="mx-auto max-w-[17rem] rounded-[1.6rem] border border-line-strong p-4">
        <p className="text-xs text-ink-3">Apex Engineering Studio asks you to approve</p>
        <p className="mt-2 font-display text-lg font-semibold leading-snug text-ink">Payment gateway</p>
        <p className="mt-2 text-2xl font-semibold tabular-nums text-ink">₹50,000.00</p>
        <p className="text-sm text-ink-2">Delivery moves to 30 Nov 2026</p>
        <p className="mt-4 text-xs text-ink-3">Signed by</p>
        <div className="flex items-end justify-between gap-2 border-b border-dashed border-line-strong pb-1.5">
          <span className="rise font-display text-lg text-ink" style={delay(300)}>
            Rachel Green
          </span>
          <span className="rise flex h-6 w-6 items-center justify-center rounded-md bg-brand text-on-brand" style={delay(520)}>
            <Check aria-hidden="true" className="h-4 w-4" />
          </span>
        </div>
      </div>
    </Frame>
  );
}

const HISTORY = [
  { label: "Version 1 sent to the client", dot: "bg-chart-baseline" },
  { label: "Client asks for changes", dot: "bg-chart-pending" },
  { label: "Version 2 sent to the client", dot: "bg-chart-baseline" },
  { label: "Version 2 approved by name", dot: "bg-chart-approved" },
  { label: "Project totals updated", dot: "bg-chart-approved" },
];

function History() {
  return (
    <Frame title="Activity" status="Payment gateway">
      <ol aria-label="Example history of a change request" className="ml-1 space-y-4 border-l border-line pl-5">
        {HISTORY.map((step, index) => (
          <li key={step.label} className="rise relative text-sm text-ink" style={delay(index * 110)}>
            <span aria-hidden="true" className={cn("absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-sm", step.dot)} />
            {step.label}
          </li>
        ))}
      </ol>
    </Frame>
  );
}

const PREVIEWS: Record<PreviewKey, () => React.ReactElement> = {
  baseline: Baseline,
  deliverables: Deliverables,
  draft: Draft,
  link: ApprovalLink,
  approve: Approve,
  history: History,
};

export function StoryPreview({ name }: { name: PreviewKey }) {
  const Preview = PREVIEWS[name];
  return <Preview />;
}
