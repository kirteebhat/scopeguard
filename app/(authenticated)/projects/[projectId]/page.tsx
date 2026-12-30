import React from "react";
import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProjectById } from "@/lib/data/projects";
import { getProjectDeliverables } from "@/lib/data/deliverables";
import { getProjectChangeRequests } from "@/lib/data/change-requests";
import { getWorkspaceContextOrRedirect } from "@/lib/data/auth-context";
import { formatMinorToCurrency } from "@/lib/domain/money";
import { PageHeader } from "@/components/ui/PageHeader";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProjectImpactCard } from "@/components/projects/ProjectImpactCard";
import { ProjectTabs } from "@/components/projects/ProjectTabs";
import { DeliverableProgressPanel } from "@/components/dashboard/ProjectHealth";
import { summarizeDeliverables } from "@/lib/domain/overview";
import { ActivityFeed } from "@/components/activity/ActivityFeed";
import { getProjectActivityLogs } from "@/lib/data/activity";
import {
  Settings,
  FileText,
  ArrowRight,
  Plus,
  Download,
  Compass,
} from "lucide-react";
import { endSentence } from "@/lib/utils";

interface ProjectDetailPageProps {
  params: Promise<{ projectId: string }>;
}

export async function generateMetadata({
  params,
}: ProjectDetailPageProps): Promise<Metadata> {
  const { projectId } = await params;
  try {
    const project = await getProjectById(projectId);
    return {
      title: `${project.name} - ScopeGuard`,
      description: endSentence(`Contract scope and budget baseline for ${project.clientName}`),
    };
  } catch {
    return {
      title: "Project Detail - ScopeGuard",
    };
  }
}

export default async function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const { projectId } = await params;
  await getWorkspaceContextOrRedirect();

  let project;
  try {
    project = await getProjectById(projectId);
  } catch {
    notFound();
  }

  const deliverables = await getProjectDeliverables(projectId);
  const changeRequests = await getProjectChangeRequests(projectId);
  const activities = await getProjectActivityLogs(projectId);

  // Next action computation based on project & change request states
  const pendingCount = changeRequests.filter((c) => c.status === "pending_approval").length;
  const draftCount = changeRequests.filter((c) => c.status === "draft").length;

  let nextAction: { title: string; description: string; href: string; label: string } | null = null;
  if (deliverables.length === 0) {
    nextAction = {
      title: "Add Contract Deliverables",
      description: "Define baseline deliverables agreed in the statement of work to easily detect scope creep.",
      href: `/projects/${project.id}/settings`,
      label: "Add Deliverables",
    };
  } else if (pendingCount > 0) {
    nextAction = {
      title: `${pendingCount} Proposal${pendingCount > 1 ? "s" : ""} Pending Client Sign-off`,
      description: "Client approval links are currently active. Review proposals or resend links to secure client decision.",
      href: `/projects/${project.id}/changes`,
      label: "Review Pending Proposals",
    };
  } else if (draftCount > 0) {
    nextAction = {
      title: "Draft Change Request in Progress",
      description: "You have unsubmitted change orders. Finalize scope details and publish client proposal links.",
      href: `/projects/${project.id}/changes`,
      label: "Review Drafts",
    };
  } else {
    nextAction = {
      title: "Scope Baseline Protected",
      description: "All change orders are resolved. When new client requests emerge, create a change request before beginning unbilled work.",
      href: `/changes/new?projectId=${project.id}`,
      label: "New Change Request",
    };
  }

  const getDeliverableStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge variant="success">Completed</Badge>;
      case "in_progress":
        return <Badge variant="info">In Progress</Badge>;
      case "cancelled":
        return <Badge variant="default">Cancelled</Badge>;
      case "pending":
      default:
        return <Badge variant="warning">Pending</Badge>;
    }
  };

  const projectStatus: Record<string, { label: string; variant: BadgeVariant }> = {
    active: { label: "Active", variant: "success" },
    completed: { label: "Completed", variant: "info" },
    on_hold: { label: "On Hold", variant: "warning" },
    archived: { label: "Archived", variant: "default" },
  };
  const requestStatus: Record<string, { label: string; variant: BadgeVariant }> = {
    draft: { label: "Draft", variant: "draft" },
    pending_approval: { label: "Pending approval", variant: "pending" },
    approved: { label: "Approved", variant: "approved" },
    rejected: { label: "Rejected", variant: "rejected" },
    withdrawn: { label: "Withdrawn", variant: "withdrawn" },
  };
  const status = projectStatus[project.status] ?? { label: project.status, variant: "default" as const };

  const baseline: Array<{ term: string; value: React.ReactNode }> = [
    { term: "Status", value: status.label },
    { term: "Client Organization", value: project.clientName },
    {
      term: "Primary Contact",
      value: project.clientContactName || (
        <Link href={`/projects/${project.id}/settings`} className="text-brand-ink underline-offset-4 hover:underline">
          + Add contact
        </Link>
      ),
    },
    ...(project.clientContactEmail ? [{ term: "Contact Email", value: project.clientContactEmail }] : []),
    { term: "Currency", value: project.currency },
    { term: "Default Hourly Rate", value: `${formatMinorToCurrency(project.hourlyRateMinor, project.currency)}/hr` },
    { term: "Contract Start Date", value: project.startDate },
    { term: "Contract Deadline", value: project.originalDeadline },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        backHref="/projects"
        backLabel="All projects"
        title={project.name}
        badge={<Badge variant={status.variant}>{status.label}</Badge>}
        description={`Client: ${project.clientName}, billed in ${project.currency} from ${project.startDate}.`}
      />

      <ProjectTabs projectId={project.id} />

      <div className="flex flex-wrap items-center gap-2.5">
        <ButtonLink
          href={`/changes/new?projectId=${project.id}`}
          leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
        >
          New Change
        </ButtonLink>
        <ButtonLink
          href={`/projects/${project.id}/settings`}
          variant="outline"
          leftIcon={<Settings className="h-4 w-4" aria-hidden="true" />}
          id="projectSettingsButton"
        >
          Project Settings
        </ButtonLink>
        {/* A file download, so a plain anchor rather than a client-side navigation. */}
        <a
          href={`/api/projects/${project.id}/export-csv`}
          download
          id="exportProjectCsvButton"
          className="inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink sm:ml-auto"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Export CSV
        </a>
      </div>

      {/* Contextual Next Action Prompt */}
      {nextAction && (
        <div className="flex flex-col gap-4 rounded-2xl border border-brand/25 bg-brand-soft/60 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand text-on-brand">
              <Compass aria-hidden="true" className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-semibold text-brand-ink">Recommended next step</p>
              <h2 className="text-base font-bold text-ink">{nextAction.title}</h2>
              <p className="mt-0.5 max-w-2xl text-sm text-ink-2">{nextAction.description}</p>
            </div>
          </div>
          <ButtonLink
            href={nextAction.href}
            variant="outline"
            className="shrink-0"
            rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
          >
            {nextAction.label}
          </ButtonLink>
        </div>
      )}

      <ProjectImpactCard project={project} />

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-3">
        <div className="min-w-0 space-y-5 xl:col-span-2">
          {/* Deliverables Section */}
          <Card>
            <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
              <div className="min-w-0 flex-1 space-y-1.5">
                <CardTitle>Contract Deliverables ({deliverables.length})</CardTitle>
                <CardDescription>Agreed deliverables defined in the initial statement of work.</CardDescription>
              </div>
              <ButtonLink
                href={`/projects/${project.id}/settings`}
                variant="ghost"
                size="sm"
                rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
              >
                Manage
              </ButtonLink>
            </CardHeader>
            <CardContent className="py-2 sm:py-2">
              {deliverables.length === 0 ? (
                <div className="py-8 text-center">
                  <p className="text-sm text-ink-2">No deliverables added to this project yet.</p>
                  <ButtonLink href={`/projects/${project.id}/settings`} variant="secondary" size="sm" className="mt-3">
                    Add Deliverable
                  </ButtonLink>
                </div>
              ) : (
                <ul className="divide-y divide-divider">
                  {deliverables.map((del) => (
                    <li key={del.id} className="flex items-start justify-between gap-4 py-3.5">
                      <div className="min-w-0">
                        <p className="break-words text-sm font-semibold text-ink">{del.title}</p>
                        {del.description && <p className="mt-0.5 break-words text-sm text-ink-2">{del.description}</p>}
                      </div>
                      <div className="shrink-0">{getDeliverableStatusBadge(del.status)}</div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          {/* Change Requests Section */}
          <Card>
            <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
              <div className="min-w-0 flex-1 space-y-1.5">
                <CardTitle>Scope Change Requests</CardTitle>
                <CardDescription>Work beyond the baseline, with its cost and timeline.</CardDescription>
              </div>
              {changeRequests.length > 0 && (
                <ButtonLink
                  href={`/projects/${project.id}/changes`}
                  variant="ghost"
                  size="sm"
                  rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
                >
                  View All ({changeRequests.length})
                </ButtonLink>
              )}
            </CardHeader>
            <CardContent className="py-2 sm:py-2">
              {changeRequests.length === 0 ? (
                <div className="py-4">
                  <EmptyState
                    icon={<FileText aria-hidden="true" className="h-6 w-6" />}
                    title="No change requests yet"
                    description="When client requirements expand beyond this baseline, create a formal scope proposal to compute cost, extend deadlines, and secure client sign-off."
                    action={
                      <ButtonLink
                        href={`/changes/new?projectId=${project.id}`}
                        size="sm"
                        leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
                      >
                        Create Change Request
                      </ButtonLink>
                    }
                  />
                </div>
              ) : (
                <ul className="divide-y divide-divider">
                  {changeRequests.slice(0, 5).map((cr) => (
                    <li key={cr.id} className="relative flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3.5">
                      <div className="min-w-0">
                        <Link
                          href={`/changes/${cr.id}`}
                          className="break-words text-sm font-semibold text-ink after:absolute after:inset-0 hover:text-brand-ink"
                        >
                          {cr.title}
                        </Link>
                        {cr.deliverableTitle && (
                          <p className="mt-0.5 text-xs text-ink-2">Target: {cr.deliverableTitle}</p>
                        )}
                      </div>
                      <div className="ml-auto flex shrink-0 items-center gap-3">
                        <span className="text-sm font-bold tabular-nums text-ink">
                          {formatMinorToCurrency(cr.costMinor, project.currency)}
                        </span>
                        <Badge variant={requestStatus[cr.status]?.variant ?? "default"}>
                          {requestStatus[cr.status]?.label ?? cr.status}
                        </Badge>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="min-w-0 space-y-5">
          <DeliverableProgressPanel
            progress={summarizeDeliverables(deliverables.map((d) => d.status))}
            href={`/deliverables?project=${project.id}`}
          />

          <Card>
            <CardHeader>
              <CardTitle>Contract Baseline</CardTitle>
              <CardDescription>Fixed parameters from original contract.</CardDescription>
            </CardHeader>
            <CardContent className="py-2 sm:py-2">
              <dl className="divide-y divide-divider text-sm">
                {baseline.map((row) => (
                  <div key={row.term} className="flex justify-between gap-4 py-2.5">
                    <dt className="shrink-0 text-ink-2">{row.term}</dt>
                    <dd className="min-w-0 break-words text-right font-semibold text-ink">{row.value}</dd>
                  </div>
                ))}
              </dl>
              {project.description && (
                <div className="border-t border-divider py-3 text-sm">
                  <p className="font-medium text-ink">Scope Description:</p>
                  <p className="mt-1 break-words leading-relaxed text-ink-2">{project.description}</p>
                </div>
              )}
            </CardContent>
          </Card>

        </div>
      </div>

      <ActivityFeed activities={activities} title="Project Activity & Audit Trail" linkResources />
    </div>
  );
}
