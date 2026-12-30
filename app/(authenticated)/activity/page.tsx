import React from "react";
import { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { getWorkspaceContextOrRedirect } from "@/lib/data/auth-context";
import { getWorkspaceActivityLogs } from "@/lib/data/activity";
import { ActivityTimeline } from "./ActivityTimeline";

const LIMIT = 100;

export const metadata: Metadata = {
  title: "Activity - ScopeGuard",
  description: "The workspace audit trail.",
};

export default async function ActivityPage() {
  const { workspace } = await getWorkspaceContextOrRedirect();
  const activities = await getWorkspaceActivityLogs(workspace.id, LIMIT);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Activity"
        description={
          activities.length === LIMIT
            ? `The latest ${LIMIT} events in this workspace.`
            : "Who did what, and when, across this workspace."
        }
      />
      <ActivityTimeline activities={activities} />
    </div>
  );
}
