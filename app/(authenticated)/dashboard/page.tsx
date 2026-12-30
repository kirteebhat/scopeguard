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
import { getDashboardData } from "@/lib/data/dashboard";
import { Plus, FileEdit } from "lucide-react";

export const metadata: Metadata = {
  title: "Dashboard - ScopeGuard",
  description: "ScopeGuard agency dashboard, live metrics, and scope change management.",
};

export default async function DashboardPage() {
  const data = await getDashboardData();

  return (
    <div className="space-y-7">
      <PageHeader
        title="Dashboard"
        description="Monitor active projects, draft change requests, and client approval statuses."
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
        /* Active Workspace Dashboard with Real Metrics */
        <div className="space-y-5">
          {/* Key Metrics */}
          <DashboardMetricsGrid metrics={data.metrics} />

          {/* 2-Column Responsive Layout: Projects & Audit Stream */}
          <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-3">
            <div className="min-w-0 xl:col-span-2">
              <DashboardRecentProjects projects={data.recentProjects} />
            </div>

            <div className="min-w-0 space-y-5 xl:col-span-1">
              <ApprovedCharges metrics={data.metrics} />
              <ActivityFeed
                activities={data.recentActivity}
                title="Recent Activity"
                emptyMessage="No recent activity in this workspace."
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
