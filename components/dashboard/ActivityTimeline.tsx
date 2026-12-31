"use client";

import React, { useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ActivityList } from "@/components/activity/ActivityFeed";
import type { ActivityLogItem } from "@/lib/data/activity";

const LIMIT = 4;
const never = () => () => {};

/** The calendar day an instant falls on: the viewer's in the browser, UTC while the server renders. */
function dayKey(iso: string, local: boolean): string {
  const date = new Date(iso);
  return local
    ? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
    : date.toISOString().slice(0, 10);
}

function dayLabel(key: string, local: boolean): string {
  if (local) {
    const today = new Date();
    const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
    if (key === dayKey(today.toISOString(), true)) return "Today";
    if (key === dayKey(yesterday.toISOString(), true)) return "Yesterday";
  }
  return new Date(`${key}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" });
}

/** The latest events, grouped by the day they happened. */
export function ActivityTimeline({ activities }: { activities: ActivityLogItem[] }) {
  const local = useSyncExternalStore(never, () => true, () => false);
  const groups: Array<{ key: string; items: ActivityLogItem[] }> = [];

  for (const item of activities.slice(0, LIMIT)) {
    const key = dayKey(item.createdAt, local);
    const group = groups[groups.length - 1];
    if (group?.key === key) group.items.push(item);
    else groups.push({ key, items: [item] });
  }

  return (
    <section aria-labelledby="timeline-heading" className="panel flex h-full flex-col overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-divider px-5 py-4 sm:px-6">
        <h2 id="timeline-heading" className="headline text-xl text-ink">
          Recent Activity
        </h2>
        <Link href="/activity" className="inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold text-brand-ink hover:underline">
          View all
          <span className="sr-only"> activity</span>
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </Link>
      </div>

      {groups.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-ink-2 sm:px-6">No recent activity in this workspace.</p>
      ) : (
        <div className="space-y-5 p-5 sm:px-6">
          {groups.map((group) => (
            <section key={group.key} aria-label={dayLabel(group.key, local)}>
              <h3 className="mb-3 flex items-center gap-3 text-xs font-semibold text-ink-3">
                {dayLabel(group.key, local)}
                <span aria-hidden="true" className="h-px flex-1 bg-divider" />
              </h3>
              <ActivityList activities={group.items} linkResources />
            </section>
          ))}
        </div>
      )}
    </section>
  );
}
