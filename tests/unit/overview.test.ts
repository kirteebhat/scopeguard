import { describe, it, expect } from "vitest";
import {
  bucketByMonth,
  buildAttentionItems,
  deadlineStanding,
  summarizeDeliverables,
  summarizeScopeByCurrency,
  wholeDaysSince,
  type AttentionProject,
  type AttentionRequest,
} from "@/lib/domain/overview";

const NOW = new Date("2026-12-30T12:00:00Z");

describe("summarizeDeliverables", () => {
  it("counts each state and leaves cancelled work out of the percentage", () => {
    expect(
      summarizeDeliverables(["completed", "completed", "pending", "in_progress", "cancelled"])
    ).toEqual({ pending: 1, inProgress: 1, completed: 2, cancelled: 1, open: 2, percent: 50 });
  });

  it("has no percentage when there is nothing to complete", () => {
    expect(summarizeDeliverables([]).percent).toBeNull();
    expect(summarizeDeliverables(["cancelled"]).percent).toBeNull();
  });

  it("never rounds up to 100%", () => {
    const almost = [...Array<"completed">(199).fill("completed"), "pending" as const];
    expect(summarizeDeliverables(almost).percent).toBe(99);
  });
});

describe("bucketByMonth", () => {
  it("returns every month in the window, oldest first, across a year boundary", () => {
    const buckets = bucketByMonth([], new Date("2027-02-10T00:00:00Z"), 4);
    expect(buckets.map((b) => b.key)).toEqual(["2026-11", "2026-12", "2027-01", "2027-02"]);
  });

  it("counts by UTC month and ignores events outside the window or unreadable", () => {
    const buckets = bucketByMonth(
      [
        { kind: "raised", at: "2026-12-01T00:00:00Z" },
        { kind: "approved", at: "2026-12-31T23:59:59Z" },
        { kind: "declined", at: "2026-11-15T10:00:00Z" },
        { kind: "raised", at: "2025-12-15T10:00:00Z" },
        { kind: "raised", at: "not a date" },
      ],
      NOW,
      2
    );
    expect(buckets).toEqual([
      { key: "2026-11", raised: 0, approved: 0, declined: 1 },
      { key: "2026-12", raised: 1, approved: 1, declined: 0 },
    ]);
  });
});

describe("wholeDaysSince", () => {
  it("counts completed days and never goes negative", () => {
    expect(wholeDaysSince("2026-12-27T13:00:00Z", NOW)).toBe(2);
    expect(wholeDaysSince("2027-01-05T00:00:00Z", NOW)).toBe(0);
    expect(wholeDaysSince("nonsense", NOW)).toBe(0);
  });
});

describe("deadlineStanding", () => {
  it("separates overdue, due soon and far off", () => {
    expect(deadlineStanding("2026-12-27", "2026-12-30")).toEqual({ state: "overdue", days: 3 });
    expect(deadlineStanding("2026-12-30", "2026-12-30")).toEqual({ state: "due_soon", days: 0 });
    expect(deadlineStanding("2027-01-29", "2026-12-30")).toEqual({ state: "due_soon", days: 30 });
    expect(deadlineStanding("2027-01-30", "2026-12-30")).toBeNull();
  });
});

describe("buildAttentionItems", () => {
  const project = (over: Partial<AttentionProject>): AttentionProject => ({
    id: "p",
    name: "Project",
    clientName: "Client",
    status: "active",
    revisedDeadline: "2027-06-01",
    ...over,
  });
  const request = (over: Partial<AttentionRequest>): AttentionRequest => ({
    id: "r",
    title: "Request",
    projectName: "Project",
    status: "pending_approval",
    publishedAt: "2026-12-29T00:00:00Z",
    ...over,
  });

  it("orders overdue, then longest waiting approvals, then upcoming deadlines, then drafts", () => {
    const items = buildAttentionItems(
      [
        project({ id: "soon", revisedDeadline: "2027-01-10" }),
        project({ id: "late", revisedDeadline: "2026-12-01" }),
      ],
      [
        request({ id: "new" }),
        request({ id: "old", publishedAt: "2026-12-10T00:00:00Z" }),
        request({ id: "d1", status: "draft", publishedAt: null }),
        request({ id: "d2", status: "draft", publishedAt: null }),
        request({ id: "done", status: "approved" }),
      ],
      NOW
    );
    expect(items.map((item) => item.id)).toEqual(["late", "old", "new", "soon", "drafts"]);
    expect(items.at(-1)).toEqual({ kind: "drafts", id: "drafts", count: 2 });
  });

  it("does not chase deadlines on projects that are not active", () => {
    const items = buildAttentionItems(
      (["completed", "on_hold", "archived"] as const).map((status) =>
        project({ id: status, status, revisedDeadline: "2026-01-01" })
      ),
      [],
      NOW
    );
    expect(items).toEqual([]);
  });
});

describe("summarizeScopeByCurrency", () => {
  it("adds up each currency on its own and never across currencies", () => {
    const project = (currency: string, budgetMinor: number, approvedExtraMinor = 0, pendingMinor = 0) => ({
      currency,
      budgetMinor,
      approvedExtraMinor,
      pendingMinor,
    });

    expect(
      summarizeScopeByCurrency([
        project("USD", 100_000, 5_000),
        project("INR", 900_000, 0, 20_000),
        project("USD", 200_000, 0, 7_000),
      ])
    ).toEqual([
      { currency: "INR", projects: 1, baselineMinor: 900_000, approvedMinor: 0, pendingMinor: 20_000 },
      { currency: "USD", projects: 2, baselineMinor: 300_000, approvedMinor: 5_000, pendingMinor: 7_000 },
    ]);
  });

  it("returns nothing for a workspace without projects", () => {
    expect(summarizeScopeByCurrency([])).toEqual([]);
  });
});
