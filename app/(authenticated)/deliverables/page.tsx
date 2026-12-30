import React, { Suspense } from "react";
import { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { ListSkeleton } from "@/components/workspace/ListSkeleton";
import { getWorkspaceContextOrRedirect } from "@/lib/data/auth-context";
import { getWorkspaceRecords } from "@/lib/data/overview";
import { DeliverablesList } from "./DeliverablesList";

export const metadata: Metadata = {
  title: "Deliverables - ScopeGuard",
  description: "Agreed outputs across every project in the workspace.",
};

export default async function DeliverablesPage() {
  const { role } = await getWorkspaceContextOrRedirect();
  const { deliverables } = await getWorkspaceRecords();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Deliverables"
        description="The agreed outputs of every project and how far along each one is."
      />
      <Suspense fallback={<ListSkeleton label="Loading deliverables" />}>
        <DeliverablesList deliverables={deliverables} canManage={role === "owner" || role === "manager"} />
      </Suspense>
    </div>
  );
}
