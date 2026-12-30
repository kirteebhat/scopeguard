import React from "react";
import Link from "next/link";
import {
  FileText,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Send,
  Ban,
  FolderPlus,
  Edit3,
  Globe,
  Clock,
  ListChecks,
} from "lucide-react";
import { formatMinorToCurrency } from "@/lib/domain/money";
import type { ActivityLogItem } from "@/lib/data/activity";

interface ActivityFeedProps {
  activities: ActivityLogItem[];
  title?: string;
  emptyMessage?: string;
  /** Set when this is a shortened list; adds a link to the full one. */
  viewAllHref?: string;
  /** Adds a link from each event to the project or change request it is about. */
  linkResources?: boolean;
}

export function ActivityFeed({
  activities,
  title = "Activity & Audit Trail",
  emptyMessage = "No activity recorded yet.",
  viewAllHref,
  linkResources = false,
}: ActivityFeedProps) {
  if (!activities || activities.length === 0) {
    return (
      <section className="panel p-6">
        <h2 className="text-lg font-bold tracking-tight text-ink">{title}</h2>
        <div className="py-8 text-center text-sm text-ink-2">
          <Clock aria-hidden="true" className="mx-auto mb-2 h-6 w-6 text-faint" />
          <p>{emptyMessage}</p>
        </div>
      </section>
    );
  }

  return (
    <section className="panel overflow-hidden">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-divider p-5 sm:px-6">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-ink">
            {viewAllHref ? title : `${title} (${activities.length})`}
          </h2>
          <p className="mt-0.5 text-sm text-ink-2">
            {viewAllHref ? "The latest events in this workspace." : "Immutable audit log"}
          </p>
        </div>
        {viewAllHref && (
          <Link href={viewAllHref} className="rounded text-sm font-semibold text-brand-ink hover:underline">
            View all
          </Link>
        )}
      </div>

      <ActivityList activities={activities} linkResources={linkResources} className="p-5 sm:px-6" />
    </section>
  );
}

/** The events themselves, shared by the feed and the workspace activity page. */
export function ActivityList({
  activities,
  linkResources = false,
  className,
}: {
  activities: ActivityLogItem[];
  linkResources?: boolean;
  className?: string;
}) {
  return (
    <ol className={className}>
        {activities.map((log, index) => {
          const config = getActionConfig(log);
          const actorDisplay = formatActor(log);

          return (
            <li key={log.id} className="relative flex gap-3 pb-5 last:pb-0">
              {/* Connector to the next event */}
              {index < activities.length - 1 && (
                <span aria-hidden="true" className="absolute bottom-0 left-4 top-9 w-px bg-line" />
              )}
              <span
                aria-hidden="true"
                title={config.label}
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border ${config.iconBg} ${config.iconColor}`}
              >
                {config.icon}
              </span>

              <div className="min-w-0 flex-1 text-sm">
                <p className="break-words leading-relaxed text-ink-2">
                  {log.actorType === "client_link" ? (
                    <span className="mr-1.5 inline-flex items-center gap-1 rounded-md border border-success/25 bg-success-soft px-1.5 align-baseline text-xs font-semibold leading-5 text-success-ink">
                      <Globe aria-hidden="true" className="h-3 w-3 shrink-0" />
                      {actorDisplay}
                    </span>
                  ) : (
                    <span className="mr-1.5 font-semibold text-ink">{actorDisplay}</span>
                  )}
                  <span>{config.sentence}</span>
                </p>
                <p className="mt-1 flex flex-wrap gap-x-2 text-xs text-ink-3">
                  <span className="font-semibold text-ink-2">{config.label}</span>
                  {/* Rendered in the viewer's locale and time zone, which the server cannot know. */}
                  {getRelativeTime(log.createdAt) && (
                    <span suppressHydrationWarning>{getRelativeTime(log.createdAt)}</span>
                  )}
                  <time dateTime={log.createdAt} suppressHydrationWarning>
                    {new Date(log.createdAt).toLocaleString(undefined, {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </time>
                  {linkResources && resourceFor(log) && (
                    <Link
                      href={resourceFor(log)!.href}
                      className="rounded font-semibold text-brand-ink underline-offset-2 hover:underline"
                    >
                      {resourceFor(log)!.label}
                    </Link>
                  )}
                </p>
              </div>
            </li>
          );
        })}
    </ol>
  );
}

function resourceFor(log: ActivityLogItem): { href: string; label: string } | null {
  if (log.entityType === "change_request") {
    return { href: `/changes/${log.entityId}`, label: "Open request" };
  }
  if (log.entityType === "project") {
    return { href: `/projects/${log.entityId}`, label: "Open project" };
  }
  const projectId = log.metadata?.projectId;
  if (log.entityType === "deliverable" && typeof projectId === "string") {
    return { href: `/projects/${projectId}`, label: "Open project" };
  }
  return null;
}

/**
 * Formats actor strictly per requirement:
 * - Client: "Client (name provided: X)"
 * - User: "Full Name" or email
 * - System: "System"
 */
function formatActor(log: ActivityLogItem): string {
  if (log.actorType === "client_link") {
    const declaredName = log.actorName ? log.actorName.trim() : "Client Representative";
    return `Client (name provided: ${declaredName})`;
  }

  if (log.actorType === "user") {
    return log.actorName ? log.actorName.trim() : "Team Member";
  }

  return "System";
}

/**
 * Returns human-readable sentence and icon styling per action type.
 */
function getActionConfig(log: ActivityLogItem): {
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
  label: string;
  sentence: React.ReactNode;
} {
  const meta = log.metadata || {};

  switch (log.action) {
    case "project_created":
      return {
        icon: <FolderPlus aria-hidden="true" className="w-3.5 h-3.5" />,
        iconBg: "border-brand/25 bg-brand-soft",
        iconColor: "text-brand",
        label: "Project Created",
        sentence: (
          <>
            created project{" "}
            <strong>{String(meta.projectName || meta.name || "Project")}</strong>
            {meta.budgetMinor !== undefined && meta.currency ? (
              <>
                {" "}with baseline budget{" "}
                <span className="font-semibold text-ink">
                  {formatMinorToCurrency(Number(meta.budgetMinor), String(meta.currency))}
                </span>
              </>
            ) : null}
            .
          </>
        ),
      };

    case "project_updated":
      return {
        icon: <Edit3 aria-hidden="true" className="w-3.5 h-3.5" />,
        iconBg: "border-line bg-surface-2/60",
        iconColor: "text-ink-2",
        label: "Project Updated",
        sentence: <>updated project parameters and settings.</>,
      };

    case "change_request_created":
      return {
        icon: <FileText aria-hidden="true" className="w-3.5 h-3.5" />,
        iconBg: "border-brand/25 bg-brand-soft",
        iconColor: "text-brand",
        label: "Draft Created",
        sentence: (
          <>
            created draft change request{" "}
            <strong>{String(meta.title || "Change Request")}</strong>
            {meta.costMinor !== undefined ? (
              <>
                {" "}with estimated cost{" "}
                <span className="font-semibold text-ink">
                  {formatMinorToCurrency(Number(meta.costMinor), String(meta.currency || "USD"))}
                </span>
              </>
            ) : null}
            .
          </>
        ),
      };

    case "change_request_updated":
      return {
        icon: <Edit3 aria-hidden="true" className="w-3.5 h-3.5" />,
        iconBg: "border-line bg-surface-2/60",
        iconColor: "text-ink-2",
        label: "Draft Updated",
        sentence: (
          <>
            updated draft change request{" "}
            <strong>{String(meta.title || "Change Request")}</strong>.
          </>
        ),
      };

    case "change_request_published":
      return {
        icon: <Send aria-hidden="true" className="w-3.5 h-3.5" />,
        iconBg: "border-brand/25 bg-brand-soft",
        iconColor: "text-brand",
        label: "Proposal Published",
        sentence: (
          <>
            published Version {String(meta.version_number || "1")} for client sign-off
            {meta.cost_minor !== undefined || meta.costMinor !== undefined ? (
              <>
                {" "}valued at{" "}
                <span className="font-semibold text-ink">
                  {formatMinorToCurrency(
                    Number(meta.cost_minor ?? meta.costMinor),
                    String(meta.currency || "USD")
                  )}
                </span>
              </>
            ) : null}
            .
          </>
        ),
      };

    case "approval_token_regenerated":
      return {
        icon: <RefreshCw aria-hidden="true" className="w-3.5 h-3.5" />,
        iconBg: "border-warning/25 bg-warning-soft",
        iconColor: "text-warning-ink",
        label: "Link Regenerated",
        sentence: (
          <>
            revoked previous client link and generated a new link for Version{" "}
            {String(meta.version_number || "1")}.
          </>
        ),
      };

    case "change_request_revised":
      return {
        icon: <RefreshCw aria-hidden="true" className="w-3.5 h-3.5" />,
        iconBg: "border-warning/25 bg-warning-soft",
        iconColor: "text-warning-ink",
        label: "Proposal Revised",
        sentence: (
          <>
            revised pending proposal back to draft (active client link revoked).
          </>
        ),
      };

    case "change_request_withdrawn":
      return {
        icon: <Ban aria-hidden="true" className="w-3.5 h-3.5" />,
        iconBg: "border-line-strong/70 bg-surface-2",
        iconColor: "text-ink-2",
        label: "Proposal Withdrawn",
        sentence: (
          <>withdrew proposal (client link revoked permanently).</>
        ),
      };

    case "change_request_approved":
      return {
        icon: <CheckCircle2 aria-hidden="true" className="w-3.5 h-3.5" />,
        iconBg: "border-success/25 bg-success-soft",
        iconColor: "text-success",
        label: "Proposal Approved",
        sentence: (
          <>
            approved scope modification Version {String(meta.version_number || "1")}
            {meta.cost_minor !== undefined ? (
              <>
                {" "}for{" "}
                <span className="font-semibold text-success-ink">
                  {formatMinorToCurrency(Number(meta.cost_minor), String(meta.currency || "USD"))}
                </span>
              </>
            ) : null}
            .
          </>
        ),
      };

    case "change_request_rejected":
      return {
        icon: <XCircle aria-hidden="true" className="w-3.5 h-3.5" />,
        iconBg: "border-danger/25 bg-danger-soft",
        iconColor: "text-danger",
        label: "Proposal Declined",
        sentence: (
          <>declined scope modification Version {String(meta.version_number || "1")}.</>
        ),
      };

    case "deliverable_created":
    case "deliverable_updated":
    case "deliverable_deleted": {
      const verb = log.action === "deliverable_created" ? "added" : log.action === "deliverable_updated" ? "updated" : "removed";
      return {
        icon: <ListChecks aria-hidden="true" className="w-3.5 h-3.5" />,
        iconBg: "border-accent/25 bg-accent-soft",
        iconColor: "text-accent-ink",
        label: `Deliverable ${verb[0].toUpperCase()}${verb.slice(1)}`,
        sentence: (
          <>
            {verb} deliverable <strong>{String(meta.title || "Deliverable")}</strong>.
          </>
        ),
      };
    }

    default:
      return {
        icon: <FileText aria-hidden="true" className="w-3.5 h-3.5" />,
        iconBg: "border-line bg-surface-2/60",
        iconColor: "text-ink-2",
        label: "Activity",
        sentence: <>{log.action.replace(/_/g, " ")}.</>,
      };
  }
}

/**
 * Relative time for the past week. Older events return null; their full date is already shown.
 */
function getRelativeTime(dateStr: string): string | null {
  const diffSec = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);

  if (diffSec < 45) return "just now";
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  if (diffSec < 604800) return `${Math.floor(diffSec / 86400)}d ago`;
  return null;
}
