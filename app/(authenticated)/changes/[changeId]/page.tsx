import React from "react";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getChangeRequestById } from "@/lib/data/change-requests";
import { getChangeRequestActivityLogs } from "@/lib/data/activity";
import { getWorkspaceContextOrRedirect } from "@/lib/data/auth-context";
import { PageHeader } from "@/components/ui/PageHeader";
import { PublishedLinkHost } from "@/components/changes/PublishedLinkHost";
import { ChangeRequestForm } from "@/components/changes/ChangeRequestForm";
import { ChangeRequestReadOnlyDetail } from "@/components/changes/ChangeRequestReadOnlyDetail";
import { ActivityFeed } from "@/components/activity/ActivityFeed";

interface ChangeDetailPageProps {
  params: Promise<{ changeId: string }>;
}

export async function generateMetadata({
  params,
}: ChangeDetailPageProps): Promise<Metadata> {
  const { changeId } = await params;
  try {
    const changeRequest = await getChangeRequestById(changeId);
    return {
      title: `${changeRequest.title} - ScopeGuard`,
      description: `Change proposal details for ${changeRequest.project.name}.`,
    };
  } catch {
    return {
      title: "Change Request - ScopeGuard",
    };
  }
}

export default async function ChangeDetailPage({ params }: ChangeDetailPageProps) {
  const { changeId } = await params;
  const { role } = await getWorkspaceContextOrRedirect();

  let changeRequest;
  try {
    changeRequest = await getChangeRequestById(changeId);
  } catch {
    notFound();
  }

  const isDraft = changeRequest.status === "draft";
  const activities = await getChangeRequestActivityLogs(changeId);

  return (
    <PublishedLinkHost>
      <div className="space-y-6">
        {isDraft ? (
          <>
            <PageHeader
              backHref={`/projects/${changeRequest.projectId}/changes`}
              backLabel="Back to Change Requests"
              title="Edit Change Request Draft"
              description={`Working draft for ${changeRequest.project.name}. Changes remain uncommitted until submitted and approved.`}
            />

            {/* Draft Next Action Banner */}
            <div className="rounded-2xl border border-warning/30 bg-warning-soft/50 p-5">
              <p className="text-xs font-semibold text-warning-ink">Draft In Progress</p>
              <h2 className="text-base font-bold text-ink">Preview &amp; Submit for Client Approval</h2>
              <p className="mt-0.5 max-w-3xl text-sm text-ink-2">
                Refine the scope description, assign an affected deliverable, and set pricing. When ready, click &quot;Submit for Approval&quot; to generate the client sign-off link.
              </p>
            </div>

            <ChangeRequestForm
              project={changeRequest.project}
              deliverables={changeRequest.deliverables}
              initialData={changeRequest}
              isNew={false}
            />

            <ActivityFeed activities={activities} title="Draft History & Activity" />
          </>
        ) : (
          <ChangeRequestReadOnlyDetail
            changeRequest={changeRequest}
            userRole={role}
            activities={activities}
          />
        )}
      </div>
    </PublishedLinkHost>
  );
}

