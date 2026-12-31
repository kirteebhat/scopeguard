import React from "react";
import { Metadata } from "next";
import { ActivityFeed } from "@/components/activity/ActivityFeed";
import { DashboardEmptyWorkspace } from "@/components/dashboard";
import { ActivityTimeline } from "@/components/dashboard/ActivityTimeline";
import { AttentionCenter } from "@/components/dashboard/AttentionCenter";
import { ChangeActivityChart } from "@/components/dashboard/ChangeActivityChart";
import { ChangePipeline } from "@/components/dashboard/ChangePipeline";
import { MetricLedger } from "@/components/dashboard/MetricLedger";
import { ProjectControl } from "@/components/dashboard/ProjectControl";
import { LatestRequests, OpenDeliverables } from "@/components/dashboard/WorkInMotion";
import { WorkspaceOverview } from "@/components/dashboard/WorkspaceOverview";
import { Reveal } from "@/components/marketing/Reveal";
import { IntroOnce } from "@/components/motion/IntroOnce";
import { getAuthenticatedContext } from "@/lib/data/auth-context";
import { getDashboardData } from "@/lib/data/dashboard";
import { getDashboardOverview } from "@/lib/data/overview";

export const metadata: Metadata = {
  title: "Dashboard - ScopeGuard",
  description: "ScopeGuard agency dashboard, live metrics, and scope change management.",
};

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

export default async function DashboardPage() {
  const [data, overview, { workspace }] = await Promise.all([
    getDashboardData(),
    getDashboardOverview(),
    getAuthenticatedContext(),
  ]);

  const canManage = overview.role === "owner" || overview.role === "manager";
  const dateLabel = new Date(overview.asOf).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  const longestWaitingDays = overview.attention.reduce<number | null>(
    (longest, item) => (item.kind === "approval" ? Math.max(longest ?? 0, item.days) : longest),
    null
  );
  const overdue = overview.attention.filter((item) => item.kind === "overdue").length;
  const pending = data.metrics.pendingApprovalsCount;
  const summary = data.hasProjects
    ? [
        `${plural(data.metrics.activeProjectsCount, "project is", "projects are")} active.`,
        pending === 0
          ? "Nothing is waiting on a client."
          : `${plural(pending, "proposal is", "proposals are")} with a client${
              longestWaitingDays ? `, the oldest for ${plural(longestWaitingDays, "day", "days")}` : ""
            }.`,
        overview.deliverables.open > 0
          ? `${plural(overview.deliverables.open, "deliverable is", "deliverables are")} still open.`
          : "",
        overdue > 0 ? `${plural(overdue, "project is", "projects are")} past the deadline.` : "",
      ].filter(Boolean)
    : ["Create your first project to start tracking agreed scope and the changes clients approve."];

  return (
    <div className="space-y-5 lg:space-y-6">
      <IntroOnce />
      <WorkspaceOverview
        workspaceName={workspace.name}
        firstName={overview.firstName}
        dateLabel={dateLabel}
        summary={summary}
        hasProjects={data.hasProjects}
        canCreateProject={canManage}
        scope={overview.scope}
        charges={data.metrics.approvedChargesByCurrency}
      />

      {!data.hasProjects ? (
        <>
          <DashboardEmptyWorkspace />
          {data.recentActivity.length > 0 && (
            <ActivityFeed
              activities={data.recentActivity}
              title="Workspace Activity"
              emptyMessage="No activity recorded yet in this workspace."
            />
          )}
        </>
      ) : (
        <>
          <MetricLedger
            metrics={data.metrics}
            deliverables={overview.deliverables}
            months={overview.months}
            longestWaitingDays={longestWaitingDays}
          />

          {/* Source order is the phone order; wide screens put the chart under the attention list. */}
          <div className="grid items-start gap-5 lg:gap-6 xl:grid-cols-12 xl:grid-rows-[auto_1fr]">
            <div className="min-w-0 xl:col-span-7">
              <AttentionCenter items={overview.attention} records={overview.records} canSend={canManage} />
            </div>
            <div className="min-w-0 space-y-5 lg:space-y-6 xl:col-span-5 xl:col-start-8 xl:row-span-2 xl:row-start-1">
              <ChangePipeline requests={overview.records.changeRequests} />
              <OpenDeliverables deliverables={overview.records.deliverables} progress={overview.deliverables} />
            </div>
            <div className="min-w-0 xl:col-span-7 xl:col-start-1">
              <ChangeActivityChart months={overview.months} />
            </div>
          </div>

          <Reveal>
            <ProjectControl
              projects={overview.records.projects}
              progress={overview.deliverablesByProject}
              deliverables={overview.records.deliverables}
              requests={overview.records.changeRequests}
            />
          </Reveal>

          <Reveal className="grid items-start gap-5 lg:gap-6 xl:grid-cols-12">
            <div className="min-w-0 xl:col-span-7">
              <LatestRequests requests={overview.records.changeRequests} />
            </div>
            <div className="min-w-0 xl:col-span-5">
              <ActivityTimeline activities={data.recentActivity} />
            </div>
          </Reveal>
        </>
      )}
    </div>
  );
}
