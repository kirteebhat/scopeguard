import React, { Suspense } from "react";
import { Metadata } from "next";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { ListSkeleton } from "@/components/workspace/ListSkeleton";
import { getWorkspaceContextOrRedirect } from "@/lib/data/auth-context";
import { getWorkspaceRecords } from "@/lib/data/overview";
import { ChangeRequestsList } from "./ChangeRequestsList";

export const metadata: Metadata = {
  title: "Change Requests - ScopeGuard",
  description: "Every change request in the workspace and where it stands.",
};

export default async function ChangeRequestsPage() {
  await getWorkspaceContextOrRedirect();
  const { changeRequests, projects } = await getWorkspaceRecords();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Change Requests"
        description="Every priced change across your projects, and where each one stands."
        actions={
          projects.length > 0 ? (
            <ButtonLink href="/changes/new" leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}>
              New Change Request
            </ButtonLink>
          ) : undefined
        }
      />
      <Suspense fallback={<ListSkeleton label="Loading change requests" />}>
        <ChangeRequestsList requests={changeRequests} />
      </Suspense>
    </div>
  );
}
