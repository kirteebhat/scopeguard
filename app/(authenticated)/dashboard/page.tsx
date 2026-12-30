import React from "react";
import { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { ButtonLink } from "@/components/ui/ButtonLink";
import {
  DashboardMetricsGrid,
  ApprovedCharges,
  DashboardRecentProjects,
  DashboardEmptyWorkspace,
} from "@/components/dashboard";
import { ActivityFeed } from "@/components/activity/ActivityFeed";
import { AttentionPanel } from "@/components/dashboard/AttentionPanel";
import { ChangeActivityChart } from "@/components/dashboard/ChangeActivityChart";
import { DeliverableProgressPanel, ProjectStatusPanel } from "@/components/dashboard/ProjectHealth";
import { IntroOnce } from "@/components/motion/IntroOnce";
import { getDashboardData } from "@/lib/data/dashboard";
import { getDashboardOverview } from "@/lib/data/overview";
import { getAuthenticatedContext } from "@/lib/data/auth-context";
import { Plus, FileEdit } from "lucide-react";

export const metadata: Metadata = {
  title: "Dashboard - ScopeGuard",
  description: "ScopeGuard agency dashboard, live metrics, and scope change management.",
};

export default async function DashboardPage() {
  const [data, overview, { workspace }] = await Promise.all([
    getDashboardData(),
    getDashboardOverview(),
    getAuthenticatedContext(),
  ]);

  const asOf = new Date(overview.asOf).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  const longestWaitingDays = overview.attention.reduce<number | null>(
    (longest, item) => (item.kind === "approval" ? Math.max(longest ?? 0, item.days) : longest),
    null
  );

  return (
    <div className="space-y-6">
      <IntroOnce />
      <PageHeader
        title="Dashboard"
        description={`${overview.firstName ? `Welcome back, ${overview.firstName}. ` : ""}${workspace.name}, as of ${asOf}.`}
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            {data.hasProjects && (
              <ButtonLink
                href="/changes/new"
                variant="outline"
                leftIcon={<FileEdit className="w-4 h-4" aria-hidden="true" />}
              >
                New Change Request
              </ButtonLink>
            )}

            <ButtonLink href="/projects/new" leftIcon={<Plus className="w-4 h-4" aria-hidden="true" />}>
              New Project
            </ButtonLink>
          </div>
        }
      />

      {!data.hasProjects ? (
        /* Brand New Workspace Empty State */
        <div className="space-y-6">
          <DashboardEmptyWorkspace />
          {data.recentActivity.length > 0 && (
            <ActivityFeed
              activities={data.recentActivity}
              title="Workspace Activity"
              emptyMessage="No activity recorded yet in this workspace."
            />
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <DashboardMetricsGrid
            metrics={data.metrics}
            deliverables={overview.deliverables}
            thisMonth={overview.months[overview.months.length - 1]}
            longestWaitingDays={longestWaitingDays}
          />

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
            <div className="enter intro min-w-0 xl:col-span-2" style={{ "--i": 4 } as React.CSSProperties}>
              <ChangeActivityChart months={overview.months} />
            </div>
            <div className="enter intro min-w-0" style={{ "--i": 5 } as React.CSSProperties}>
              <AttentionPanel items={overview.attention} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            <div className="min-w-0">
              <ProjectStatusPanel counts={overview.projectStatus} />
            </div>
            <div className="min-w-0">
              <DeliverableProgressPanel progress={overview.deliverables} />
            </div>
            <div className="min-w-0 md:col-span-2 xl:col-span-1">
              <ApprovedCharges metrics={data.metrics} />
            </div>
          </div>

          <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-3">
            <div className="min-w-0 xl:col-span-2">
              <DashboardRecentProjects
                projects={data.recentProjects}
                progress={overview.deliverablesByProject}
              />
            </div>
            <div className="min-w-0">
              <ActivityFeed
                activities={data.recentActivity.slice(0, 6)}
                title="Recent Activity"
                emptyMessage="No recent activity in this workspace."
                viewAllHref="/activity"
                linkResources
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
