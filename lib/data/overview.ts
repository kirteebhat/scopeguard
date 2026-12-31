/**
 * Read-only, workspace-wide views over projects, deliverables and change requests.
 *
 * Every query runs on the signed-in user's Supabase client, so row-level security applies,
 * and is also filtered to the active workspace. Nothing here writes.
 */

import { cache } from "react";
import { getAuthenticatedContext, type MemberRole } from "./auth-context";
import { calculateProjectRollup, type ApprovedVersionSnapshot } from "@/lib/domain/impact";
import {
  bucketByMonth,
  buildAttentionItems,
  summarizeDeliverables,
  summarizeScopeByCurrency,
  type AttentionItem,
  type CurrencyScope,
  type ChangeEvent,
  type DeliverableProgress,
  type DeliverableState,
  type MonthBucket,
} from "@/lib/domain/overview";
import type { ChangeRequestStatus } from "@/lib/domain/stateMachine";
import type { ProjectStatus } from "./projects";

export interface WorkspaceProjectRef {
  id: string;
  name: string;
  clientName: string;
  status: ProjectStatus;
  currency: string;
  /** Includes deadline extensions from approved versions only. */
  revisedDeadline: string;
  originalDeadline: string;
  budgetMinor: number;
  /** Sum of approved version snapshots. */
  approvedExtraMinor: number;
  /** Estimates currently waiting for a client decision. */
  pendingMinor: number;
  updatedAt: string;
}

export interface WorkspaceDeliverable {
  id: string;
  title: string;
  description: string | null;
  status: DeliverableState;
  updatedAt: string;
  projectId: string;
  projectName: string;
  clientName: string;
}

export interface WorkspaceChangeRequest {
  id: string;
  title: string;
  description: string;
  status: ChangeRequestStatus;
  currency: string;
  /** The approved or declined version's price; otherwise the latest sent or drafted price. */
  costMinor: number;
  proposedDeadline: string | null;
  versionNumber: number | null;
  projectId: string;
  projectName: string;
  clientName: string;
  deliverableTitle: string | null;
  requestedBy: string | null;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
  decidedAt: string | null;
  decidedBy: string | null;
}

export interface WorkspaceRecords {
  projects: WorkspaceProjectRef[];
  deliverables: WorkspaceDeliverable[];
  changeRequests: WorkspaceChangeRequest[];
}

interface ProfileRow {
  id: string;
  email: string;
  full_name: string | null;
}

interface ProjectRow {
  id: string;
  name: string;
  client_name: string;
  status: ProjectStatus;
  currency: string;
  budget_minor: number;
  original_deadline: string;
  updated_at: string;
}

interface DeliverableRow {
  id: string;
  project_id: string;
  title: string;
  description: string | null;
  status: DeliverableState;
  updated_at: string;
}

interface ApprovalRow {
  decision: string;
  decided_at: string;
  actor_name: string;
}

interface VersionRow {
  id: string;
  version_number: number;
  cost_minor: number;
  currency: string;
  proposed_deadline: string | null;
  created_at: string;
  approvals: ApprovalRow | ApprovalRow[] | null;
}

interface ChangeRequestRow {
  id: string;
  project_id: string;
  title: string;
  description: string;
  status: ChangeRequestStatus;
  cost_minor: number;
  proposed_deadline: string | null;
  current_version: number | null;
  affected_deliverable_id: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  change_request_versions: VersionRow[] | null;
}

const decisionOf = (version: VersionRow): ApprovalRow | null =>
  (Array.isArray(version.approvals) ? version.approvals[0] : version.approvals) ?? null;

/** Loads the workspace once per request; every view below derives from it. */
export const getWorkspaceRecords = cache(async (): Promise<WorkspaceRecords> => {
  const { supabase, workspace } = await getAuthenticatedContext();

  const projectsResult = await supabase
    .from("projects")
    .select("id, name, client_name, status, currency, budget_minor, original_deadline, updated_at")
    .eq("workspace_id", workspace.id)
    .order("name");
  if (projectsResult.error) {
    throw new Error(`Failed to load projects: ${projectsResult.error.message}`);
  }

  const projectRows = (projectsResult.data ?? []) as unknown as ProjectRow[];
  if (projectRows.length === 0) {
    return { projects: [], deliverables: [], changeRequests: [] };
  }
  const projectIds = projectRows.map((project) => project.id);

  const [deliverablesResult, requestsResult] = await Promise.all([
    supabase
      .from("deliverables")
      .select("id, project_id, title, description, status, updated_at")
      .in("project_id", projectIds)
      .order("updated_at", { ascending: false }),
    supabase
      .from("change_requests")
      .select(
        `id, project_id, title, description, status, cost_minor, proposed_deadline,
         current_version, affected_deliverable_id, created_by, created_at, updated_at,
         change_request_versions (
           id, version_number, cost_minor, currency, proposed_deadline, created_at,
           approvals ( decision, decided_at, actor_name )
         )`
      )
      .in("project_id", projectIds)
      .order("created_at", { ascending: false }),
  ]);
  if (deliverablesResult.error) {
    throw new Error(`Failed to load deliverables: ${deliverablesResult.error.message}`);
  }
  if (requestsResult.error) {
    throw new Error(`Failed to load change requests: ${requestsResult.error.message}`);
  }

  const deliverableRows = (deliverablesResult.data ?? []) as unknown as DeliverableRow[];
  const requestRows = (requestsResult.data ?? []) as unknown as ChangeRequestRow[];

  const authorIds = [...new Set(requestRows.flatMap((row) => (row.created_by ? [row.created_by] : [])))];
  const authors = new Map<string, string>();
  if (authorIds.length > 0) {
    const { data } = await supabase.from("profiles").select("id, full_name, email").in("id", authorIds);
    for (const profile of (data ?? []) as unknown as ProfileRow[]) {
      authors.set(profile.id, profile.full_name?.trim() || profile.email);
    }
  }

  const sentPrice = (row: ChangeRequestRow) =>
    [...(row.change_request_versions ?? [])].sort((a, b) => b.version_number - a.version_number)[0]?.cost_minor ??
    row.cost_minor;

  const projects: WorkspaceProjectRef[] = projectRows.map((project) => {
    const approved: ApprovedVersionSnapshot[] = requestRows
      .filter((row) => row.project_id === project.id)
      .flatMap((row) =>
        (row.change_request_versions ?? [])
          .filter((version) => decisionOf(version)?.decision === "approved")
          .map((version) => ({
            versionId: version.id,
            changeRequestId: row.id,
            versionNumber: version.version_number,
            costMinor: version.cost_minor,
            currency: version.currency,
            proposedDeadline: version.proposed_deadline,
          }))
      );
    const rollup = calculateProjectRollup(
      {
        id: project.id,
        name: project.name,
        currency: project.currency,
        budgetMinor: project.budget_minor,
        originalDeadline: project.original_deadline,
      },
      approved,
      []
    );
    return {
      id: project.id,
      name: project.name,
      clientName: project.client_name,
      status: project.status,
      currency: project.currency,
      revisedDeadline: rollup.revisedDeadline,
      originalDeadline: project.original_deadline,
      budgetMinor: project.budget_minor,
      approvedExtraMinor: rollup.approvedExtraMinor,
      pendingMinor: requestRows
        .filter((row) => row.project_id === project.id && row.status === "pending_approval")
        .reduce((sum, row) => sum + sentPrice(row), 0),
      updatedAt: project.updated_at,
    };
  });

  const projectById = new Map(projects.map((project) => [project.id, project]));
  const deliverableTitles = new Map(deliverableRows.map((row) => [row.id, row.title]));

  const deliverables: WorkspaceDeliverable[] = deliverableRows.map((row) => ({
    id: row.id,
    title: row.title,
    description: row.description,
    status: row.status,
    updatedAt: row.updated_at,
    projectId: row.project_id,
    projectName: projectById.get(row.project_id)?.name ?? "Project",
    clientName: projectById.get(row.project_id)?.clientName ?? "",
  }));

  const changeRequests: WorkspaceChangeRequest[] = requestRows.map((row) => {
    const versions = [...(row.change_request_versions ?? [])].sort(
      (a, b) => b.version_number - a.version_number
    );
    const decided = versions.find((version) => decisionOf(version));
    const decision = decided ? decisionOf(decided) : null;
    const latest = versions[0];
    const isDecided = row.status === "approved" || row.status === "rejected";
    // Drafts show what is being edited; everything else shows what the client was sent.
    const shown = row.status === "draft" ? undefined : isDecided ? (decided ?? latest) : latest;
    const project = projectById.get(row.project_id);

    return {
      id: row.id,
      title: row.title,
      description: row.description,
      status: row.status,
      currency: shown?.currency ?? project?.currency ?? "USD",
      costMinor: shown?.cost_minor ?? row.cost_minor,
      proposedDeadline: shown ? shown.proposed_deadline : row.proposed_deadline,
      versionNumber: row.current_version,
      projectId: row.project_id,
      projectName: project?.name ?? "Project",
      clientName: project?.clientName ?? "",
      deliverableTitle: row.affected_deliverable_id
        ? (deliverableTitles.get(row.affected_deliverable_id) ?? null)
        : null,
      requestedBy: row.created_by ? (authors.get(row.created_by) ?? null) : null,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      publishedAt: row.status === "draft" ? null : (latest?.created_at ?? null),
      decidedAt: isDecided ? (decision?.decided_at ?? null) : null,
      decidedBy: isDecided ? (decision?.actor_name ?? null) : null,
    };
  });

  return { projects, deliverables, changeRequests };
});

export interface DashboardOverview {
  firstName: string | null;
  asOf: string;
  deliverables: DeliverableProgress;
  deliverablesByProject: Record<string, DeliverableProgress>;
  projectStatus: Record<ProjectStatus, number>;
  months: MonthBucket[];
  attention: AttentionItem[];
  scope: CurrencyScope[];
  records: WorkspaceRecords;
  /** The signed-in member's role, to show only the actions they can take. */
  role: MemberRole;
}

export async function getDashboardOverview(): Promise<DashboardOverview> {
  const { supabase, user, role } = await getAuthenticatedContext();
  const [records, profile] = await Promise.all([
    getWorkspaceRecords(),
    supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle(),
  ]);
  const now = new Date();

  const projectStatus: Record<ProjectStatus, number> = {
    active: 0,
    on_hold: 0,
    completed: 0,
    archived: 0,
  };
  for (const project of records.projects) projectStatus[project.status] += 1;

  const deliverablesByProject: Record<string, DeliverableProgress> = {};
  for (const project of records.projects) {
    deliverablesByProject[project.id] = summarizeDeliverables(
      records.deliverables.filter((d) => d.projectId === project.id).map((d) => d.status)
    );
  }

  const events: ChangeEvent[] = records.changeRequests.flatMap((request) => {
    const list: ChangeEvent[] = [{ kind: "raised", at: request.createdAt }];
    if (request.decidedAt) {
      list.push({ kind: request.status === "approved" ? "approved" : "declined", at: request.decidedAt });
    }
    return list;
  });

  const fullName = (profile.data as unknown as Pick<ProfileRow, "full_name"> | null)?.full_name;

  return {
    firstName: fullName?.trim().split(/\s+/)[0] || null,
    asOf: now.toISOString(),
    deliverables: summarizeDeliverables(records.deliverables.map((d) => d.status)),
    deliverablesByProject,
    projectStatus,
    months: bucketByMonth(events, now),
    attention: buildAttentionItems(records.projects, records.changeRequests, now),
    scope: summarizeScopeByCurrency(records.projects),
    records,
    role,
  };
}
