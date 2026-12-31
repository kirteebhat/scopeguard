/**
 * Pure calculations behind the workspace overview: deliverable progress, monthly change
 * activity and the list of things waiting on someone. No framework or database imports.
 */

import { parseDateToUtcMidnight } from "./impact";

const MS_PER_DAY = 86_400_000;

export type DeliverableState = "pending" | "in_progress" | "completed" | "cancelled";

export interface DeliverableProgress {
  pending: number;
  inProgress: number;
  completed: number;
  cancelled: number;
  /** Pending plus in progress. */
  open: number;
  /** Completed as a share of everything not cancelled; null when there is nothing to complete. */
  percent: number | null;
}

export function summarizeDeliverables(states: readonly DeliverableState[]): DeliverableProgress {
  let pending = 0;
  let inProgress = 0;
  let completed = 0;
  let cancelled = 0;

  for (const state of states) {
    if (state === "pending") pending += 1;
    else if (state === "in_progress") inProgress += 1;
    else if (state === "completed") completed += 1;
    else cancelled += 1;
  }

  const open = pending + inProgress;
  const countable = open + completed;

  return {
    pending,
    inProgress,
    completed,
    cancelled,
    open,
    // Rounded down, so 100% only ever means everything is done.
    percent: countable === 0 ? null : Math.floor((completed * 100) / countable),
  };
}

export type ChangeEventKind = "raised" | "approved" | "declined";

export interface ChangeEvent {
  kind: ChangeEventKind;
  /** ISO timestamp. */
  at: string;
}

export interface MonthBucket {
  /** YYYY-MM, in UTC. */
  key: string;
  raised: number;
  approved: number;
  declined: number;
}

/** Counts events into the last `months` calendar months, oldest first, including empty months. */
export function bucketByMonth(events: readonly ChangeEvent[], now: Date, months = 6): MonthBucket[] {
  const buckets: MonthBucket[] = [];
  for (let back = months - 1; back >= 0; back -= 1) {
    const month = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - back, 1));
    buckets.push({ key: month.toISOString().slice(0, 7), raised: 0, approved: 0, declined: 0 });
  }

  const byKey = new Map(buckets.map((bucket) => [bucket.key, bucket]));
  for (const event of events) {
    const time = Date.parse(event.at);
    if (Number.isNaN(time)) continue;
    const bucket = byKey.get(new Date(time).toISOString().slice(0, 7));
    if (bucket) bucket[event.kind] += 1;
  }

  return buckets;
}

/** Whole days elapsed since a timestamp. Never negative. */
export function wholeDaysSince(at: string, now: Date): number {
  const time = Date.parse(at);
  if (Number.isNaN(time)) return 0;
  return Math.max(0, Math.floor((now.getTime() - time) / MS_PER_DAY));
}

export interface DeadlineStanding {
  state: "overdue" | "due_soon";
  /** Days past the deadline when overdue, days left (0 is today) when due soon. */
  days: number;
}

/** Both dates are YYYY-MM-DD. Returns null when the deadline is comfortably ahead. */
export function deadlineStanding(
  deadline: string,
  today: string,
  soonWithinDays = 30
): DeadlineStanding | null {
  const days = Math.round(
    (parseDateToUtcMidnight(deadline) - parseDateToUtcMidnight(today)) / MS_PER_DAY
  );
  if (days < 0) return { state: "overdue", days: -days };
  if (days <= soonWithinDays) return { state: "due_soon", days };
  return null;
}

export interface AttentionProject {
  id: string;
  name: string;
  clientName: string;
  status: "active" | "completed" | "on_hold" | "archived";
  /** YYYY-MM-DD, including approved extensions. */
  revisedDeadline: string;
}

export interface AttentionRequest {
  id: string;
  title: string;
  projectName: string;
  status: "draft" | "pending_approval" | "approved" | "rejected" | "withdrawn";
  /** When the current version was sent to the client; null for drafts. */
  publishedAt: string | null;
}

export type AttentionItem =
  | { kind: "overdue" | "due_soon"; id: string; title: string; clientName: string; days: number }
  | { kind: "approval"; id: string; title: string; projectName: string; days: number }
  | { kind: "drafts"; id: "drafts"; count: number };

/**
 * Orders what needs a person: missed deadlines first, then proposals the client has had the
 * longest, then deadlines coming up, then drafts nobody has sent yet.
 * Only active projects carry a deadline; finished, paused and archived ones are not chased.
 */
export function buildAttentionItems(
  projects: readonly AttentionProject[],
  requests: readonly AttentionRequest[],
  now: Date
): AttentionItem[] {
  const today = now.toISOString().slice(0, 10);
  const overdue: Array<Extract<AttentionItem, { clientName: string }>> = [];
  const dueSoon: Array<Extract<AttentionItem, { clientName: string }>> = [];

  for (const project of projects) {
    if (project.status !== "active") continue;
    const standing = deadlineStanding(project.revisedDeadline, today);
    if (!standing) continue;
    (standing.state === "overdue" ? overdue : dueSoon).push({
      kind: standing.state,
      id: project.id,
      title: project.name,
      clientName: project.clientName,
      days: standing.days,
    });
  }

  const approvals = requests
    .filter((request) => request.status === "pending_approval")
    .map((request) => ({
      kind: "approval" as const,
      id: request.id,
      title: request.title,
      projectName: request.projectName,
      days: request.publishedAt ? wholeDaysSince(request.publishedAt, now) : 0,
    }));

  const drafts = requests.filter((request) => request.status === "draft").length;

  return [
    ...overdue.sort((a, b) => b.days - a.days),
    ...approvals.sort((a, b) => b.days - a.days),
    ...dueSoon.sort((a, b) => a.days - b.days),
    ...(drafts > 0 ? [{ kind: "drafts" as const, id: "drafts" as const, count: drafts }] : []),
  ];
}

export interface ScopeInput {
  currency: string;
  /** Agreed contract value. */
  budgetMinor: number;
  /** Added by approved change requests. */
  approvedExtraMinor: number;
  /** Estimates currently waiting for a client decision. */
  pendingMinor: number;
}

export interface CurrencyScope {
  currency: string;
  projects: number;
  baselineMinor: number;
  approvedMinor: number;
  pendingMinor: number;
}

/** Agreed, approved and waiting amounts per currency, largest contract value first. Never summed across currencies. */
export function summarizeScopeByCurrency(projects: readonly ScopeInput[]): CurrencyScope[] {
  const totals = new Map<string, CurrencyScope>();
  for (const project of projects) {
    const total = totals.get(project.currency) ?? {
      currency: project.currency,
      projects: 0,
      baselineMinor: 0,
      approvedMinor: 0,
      pendingMinor: 0,
    };
    total.projects += 1;
    total.baselineMinor += project.budgetMinor;
    total.approvedMinor += project.approvedExtraMinor;
    total.pendingMinor += project.pendingMinor;
    totals.set(project.currency, total);
  }
  return [...totals.values()].sort((a, b) => b.baselineMinor - a.baselineMinor);
}
