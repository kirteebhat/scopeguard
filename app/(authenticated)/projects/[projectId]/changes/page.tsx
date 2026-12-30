import React, { Suspense } from "react";
import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProjectById } from "@/lib/data/projects";
import { getProjectChangeRequests } from "@/lib/data/change-requests";
import { getWorkspaceContextOrRedirect } from "@/lib/data/auth-context";
import { PageHeader } from "@/components/ui/PageHeader";
import { Plus, ArrowLeft, Settings, Download } from "lucide-react";
import { ProjectChangesClientList } from "./ProjectChangesClientList";
import { ButtonLink, buttonLinkClasses } from "@/components/ui/ButtonLink";
import { endSentence } from "@/lib/utils";

interface ProjectChangesPageProps {
  params: Promise<{ projectId: string }>;
}

export async function generateMetadata({
  params,
}: ProjectChangesPageProps): Promise<Metadata> {
  const { projectId } = await params;
  try {
    const project = await getProjectById(projectId);
    return {
      title: `Change Requests - ${project.name} - ScopeGuard`,
      description: endSentence(`Review and propose scope modifications for ${project.clientName}`),
    };
  } catch {
    return {
      title: "Change Requests - ScopeGuard",
    };
  }
}

export default async function ProjectChangesPage({ params }: ProjectChangesPageProps) {
  const { projectId } = await params;
  await getWorkspaceContextOrRedirect();

  let project;
  try {
    project = await getProjectById(projectId);
  } catch {
    notFound();
  }

  const changeRequests = await getProjectChangeRequests(projectId);
  const canCreate = true; // All roles (owner, manager, member) can create drafts per DECISIONS.md

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-xs text-ink-2">
        <Link href={`/projects/${project.id}`} className="hover:text-brand flex items-center gap-1">
          <ArrowLeft aria-hidden="true" className="w-3.5 h-3.5" />
          <span>Back to {project.name}</span>
        </Link>
      </div>

      <PageHeader
        title="Scope Change Requests"
        description={endSentence(`Commercial scope modifications, additional billing proposals, and deadline extensions for ${project.clientName}`)}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={`/api/projects/${project.id}/export-csv`}
              download
              className={buttonLinkClasses("secondary", "sm")}
              id="exportCsvButton"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              Export CSV
            </a>
            <ButtonLink
              href={`/projects/${project.id}/settings`}
              variant="ghost"
              size="sm"
              leftIcon={<Settings aria-hidden="true" className="w-4 h-4" />}
            >
              Project Settings
            </ButtonLink>
            <ButtonLink
              href={`/changes/new?projectId=${project.id}`}
              variant="primary"
              leftIcon={<Plus aria-hidden="true" className="w-4 h-4" />}
              id="newChangeRequestButton"
            >
              New Change Request
            </ButtonLink>
          </div>
        }
      />

      <Suspense fallback={<div className="h-40 bg-surface-2 rounded-xl animate-pulse" />}>
        <ProjectChangesClientList
          project={project}
          initialChanges={changeRequests}
          canCreate={canCreate}
        />
      </Suspense>
    </div>
  );
}
