"use client";

import React, { useState, useSyncExternalStore } from "react";
import { History } from "lucide-react";
import { ActivityList } from "@/components/activity/ActivityFeed";
import { EmptyState } from "@/components/ui/EmptyState";
import { FilterTabs } from "@/components/workspace/FilterTabs";
import type { ActivityLogItem } from "@/lib/data/activity";

const TYPES = [
  { value: "all", label: "All" },
  { value: "change_request", label: "Change requests" },
  { value: "project", label: "Projects" },
  { value: "deliverable", label: "Deliverables" },
];

const subscribe = () => () => {};

export function ActivityTimeline({ activities }: { activities: ActivityLogItem[] }) {
  const [type, setType] = useState("all");
  // The server cannot know the viewer's time zone: group by UTC first, then by their own day.
  const isBrowser = useSyncExternalStore(subscribe, () => true, () => false);

  if (activities.length === 0) {
    return (
      <EmptyState
        icon={<History aria-hidden="true" className="h-6 w-6" />}
        title="No activity yet"
        description="Projects, deliverables and change requests leave a record here as they change."
      />
    );
  }

  const visible = activities.filter((log) => type === "all" || log.entityType === type);
  const days = new Map<string, ActivityLogItem[]>();
  for (const log of visible) {
    const label = new Date(log.createdAt).toLocaleDateString("en-GB", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: isBrowser ? undefined : "UTC",
    });
    days.set(label, [...(days.get(label) ?? []), log]);
  }

  return (
    <div className="space-y-5">
      <FilterTabs
        label="Filter by type"
        value={type}
        onChange={setType}
        options={TYPES.map((option) => ({
          ...option,
          count:
            option.value === "all"
              ? activities.length
              : activities.filter((log) => log.entityType === option.value).length,
        }))}
      />

      {visible.length === 0 ? (
        <p className="panel p-8 text-center text-sm text-ink-2">No activity of this type yet.</p>
      ) : (
        [...days].map(([label, logs]) => (
          <section key={label} aria-label={label} className="grid gap-3 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-6">
            <h2 className="text-sm font-bold text-ink-2 lg:sticky lg:top-20 lg:self-start lg:pt-5">{label}</h2>
            <div className="panel p-5 sm:px-6">
              <ActivityList activities={logs} linkResources />
            </div>
          </section>
        ))
      )}
    </div>
  );
}
