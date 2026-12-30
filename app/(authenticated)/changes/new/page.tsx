import React from "react";
import { Metadata } from "next";
import { getProjectById, getWorkspaceProjects } from "@/lib/data/projects";
import { getProjectDeliverables } from "@/lib/data/deliverables";
import { getWorkspaceContextOrRedirect } from "@/lib/data/auth-context";
import { PageHeader } from "@/components/ui/PageHeader";
import { PublishedLinkHost } from "@/components/changes/PublishedLinkHost";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { EmptyState } from "@/components/ui/EmptyState";
import { ChangeRequestForm } from "@/components/changes/ChangeRequestForm";
import { Plus, FolderKanban } from "lucide-react";

export const metadata: Metadata = {
  title: "New Change Request - ScopeGuard",
  description: "Draft a new client change proposal with live impact calculation.",
};

interface NewChangePageProps {
  searchParams: Promise<{ projectId?: string }>;
}

export default async function NewChangePage({ searchParams }: NewChangePageProps) {
  const { projectId } = await searchParams;
  await getWorkspaceContextOrRedirect();

  const workspaceProjects = await getWorkspaceProjects();

  if (workspaceProjects.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="New Change Request"
          description="Create a client-approved scope change order."
        />
        <EmptyState
          icon={<FolderKanban aria-hidden="true" className="h-6 w-6" />}
          title="No projects found"
          description="A project contract baseline is required before creating scope change requests."
          action={
            <ButtonLink href="/projects/new" leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}>
              Create Project First
            </ButtonLink>
          }
        />
      </div>
    );
  }

  // Determine active target project
  const targetProjectId = projectId || workspaceProjects[0].id;
  const project = await getProjectById(targetProjectId);
  const deliverables = await getProjectDeliverables(targetProjectId);

  return (
    <PublishedLinkHost>
      <div className="space-y-6">
        <PageHeader
          backHref={`/projects/${project.id}/changes`}
          backLabel="Back to Change Requests"
          title="Draft Change Request"
          description={`Propose a commercial scope adjustment for ${project.name} (${project.clientName}).`}
        />

        <ChangeRequestForm
          project={project}
          deliverables={deliverables}
          isNew={true}
        />
      </div>
    </PublishedLinkHost>
  );
}
