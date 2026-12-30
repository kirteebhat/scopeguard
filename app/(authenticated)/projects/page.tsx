import React, { Suspense } from "react";
import { Metadata } from "next";
import { getWorkspaceProjects } from "@/lib/data/projects";
import { getWorkspaceContextOrRedirect } from "@/lib/data/auth-context";
import { PageHeader } from "@/components/ui/PageHeader";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Plus } from "lucide-react";
import { Skeleton } from "@/components/ui/Skeleton";
import { ProjectsClientList } from "./ProjectsClientList";

export const metadata: Metadata = {
  title: "Projects - ScopeGuard",
  description: "View and manage agency projects and client scope baselines.",
};

export default async function ProjectsPage() {
  const { role } = await getWorkspaceContextOrRedirect();
  const projects = await getWorkspaceProjects();
  const canCreate = role === "owner" || role === "manager";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Projects"
        description="Manage project baselines, deliverable milestones, and change proposals."
        actions={
          canCreate ? (
            <ButtonLink href="/projects/new" leftIcon={<Plus className="w-4 h-4" aria-hidden="true" />} id="newProjectButton">
              New Project
            </ButtonLink>
          ) : undefined
        }
      />

      <Suspense fallback={<Skeleton className="h-64 w-full rounded-2xl" />}>
        <ProjectsClientList initialProjects={projects} canCreate={canCreate} />
      </Suspense>
    </div>
  );
}
