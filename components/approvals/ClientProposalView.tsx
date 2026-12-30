"use client";

import React, { useState } from "react";
import {
  Shield,
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
  FileText,
  ShieldCheck,
  Building2,
  Info,
} from "lucide-react";
import { formatMinorToCurrency } from "@/lib/domain/money";
import type { ResolvedProposal, SubmitDecisionResult } from "@/lib/data/approvals";
import { submitClientDecisionAction } from "@/app/actions/approvals";
import { ScopeLine } from "@/components/projects/ScopeLine";
import { ThemeSwitcher } from "@/components/theme/ThemeSwitcher";
import { Badge } from "@/components/ui/Badge";
import { Dialog, DialogFooter } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Textarea } from "@/components/ui/Textarea";

/** Contract dates are stored as YYYY-MM-DD; format them without shifting across time zones. */
function formatContractDate(value: string) {
  const date = new Date(`${value.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

/** A tick that draws itself once. */
function DrawnCheckmark() {
  return (
    <svg
      className="h-9 w-9"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle className="draw-stroke" cx="12" cy="12" r="10" pathLength={1} />
      <path
        className="draw-stroke"
        d="m9 12 2 2 4-4"
        pathLength={1}
        style={{ "--i": 1 } as React.CSSProperties}
      />
    </svg>
  );
}

/** Full-page message for links that cannot show a proposal. */
function LinkNotice({
  icon: Icon,
  tone,
  title,
  children,
}: {
  icon: typeof Clock;
  tone: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <StateShell>
      <div className="panel enter p-8 text-center sm:p-10">
        <div className={`mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl ${tone}`}>
          <Icon className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight text-ink">{title}</h1>
        <p className="mx-auto mt-3 max-w-md text-base text-ink-2">{children}</p>
      </div>
    </StateShell>
  );
}

interface ClientProposalViewProps {
  token: string;
  initialProposal: ResolvedProposal;
}

export function ClientProposalView({
  token,
  initialProposal,
}: ClientProposalViewProps) {
  const [proposal, setProposal] = useState<ResolvedProposal>(initialProposal);
  const [isApproveOpen, setIsApproveOpen] = useState(false);
  const [isRejectOpen, setIsRejectOpen] = useState(false);
  const [actorName, setActorName] = useState("");
  const [rejectNotes, setRejectNotes] = useState("");
  const [nameError, setNameError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  // Friendly State 1: Invalid / Not Found
  if (proposal.status === "not_found") {
    return (
      <LinkNotice icon={AlertCircle} tone="bg-danger-soft text-danger-ink" title="Invalid Proposal Link">
        This approval link is invalid or does not exist. Please check the URL or contact your
        service provider for an updated link.
      </LinkNotice>
    );
  }

  // Friendly State 2: Expired
  if (proposal.status === "expired") {
    return (
      <LinkNotice icon={Clock} tone="bg-warning-soft text-warning-ink" title="Proposal Link Expired">
        This proposal link expired after 14 days without a client decision. Please contact your
        agency to request a fresh approval link.
      </LinkNotice>
    );
  }

  // Friendly State 3: Revoked / Superseded
  if (proposal.status === "revoked" || proposal.status === "superseded") {
    return (
      <LinkNotice icon={FileText} tone="bg-brand-soft text-brand-ink" title="Proposal Link Updated">
        This proposal was updated; ask your agency for the new link.
      </LinkNotice>
    );
  }

  // Friendly State 4: Rate Limited
  if (proposal.status === "rate_limited") {
    return (
      <LinkNotice icon={Shield} tone="bg-warning-soft text-warning-ink" title="Too Many Requests">
        Too many requests. Please wait a few moments before trying again.
      </LinkNotice>
    );
  }

  // Friendly State 5: Already Decided (or newly decided in this session)
  if (proposal.status === "already_decided" || proposal.decision) {
    const isApproved = proposal.decision === "approved";
    return (
      <StateShell agencyName={proposal.agencyName} projectName={proposal.projectName}>
        <div className="panel enter overflow-hidden">
          <div className="p-6 text-center sm:p-10">
            <div
              className={`mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl ${
                isApproved ? "bg-success-soft text-success" : "bg-danger-soft text-danger"
              }`}
            >
              {isApproved ? (
                <DrawnCheckmark />
              ) : (
                <XCircle className="h-9 w-9" aria-hidden="true" />
              )}
            </div>

            <Badge variant={isApproved ? "approved" : "rejected"}>
              {isApproved ? "Proposal Approved" : "Proposal Declined"}
            </Badge>

            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              Decision Already Recorded
            </h1>
            <p className="mx-auto mt-2 max-w-md text-ink-2">
              A decision has already been recorded for this proposal. No further action is
              required.
            </p>
          </div>

          <dl className="divide-y divide-divider border-t border-divider px-6 sm:px-10">
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-ink-2">Recorded Decision</dt>
              <dd
                className={`font-semibold capitalize ${
                  isApproved ? "text-success-ink" : "text-danger-ink"
                }`}
              >
                {proposal.decision}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="shrink-0 text-ink-2">Signatory Name</dt>
              <dd className="min-w-0 break-words text-right font-semibold text-ink">
                {proposal.actorName || "Client Representative"}
              </dd>
            </div>
            {proposal.decidedAt && (
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="text-ink-2">Timestamp</dt>
                <dd className="text-right text-ink">
                  <time dateTime={proposal.decidedAt} suppressHydrationWarning>
                    {new Date(proposal.decidedAt).toLocaleString(undefined, {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </time>
                </dd>
              </div>
            )}
            {proposal.snapshot && (
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="text-ink-2">Proposal Version</dt>
                <dd className="font-semibold text-ink">
                  Version {proposal.snapshot.version_number}
                </dd>
              </div>
            )}
          </dl>

          {proposal.snapshot && (
            <div className="border-t border-divider bg-surface-2/40 px-6 py-6 sm:px-10">
              <h2 className="text-base font-bold text-ink">Decided Proposal Summary</h2>
              <p className="mt-2 font-semibold text-ink">{proposal.snapshot.title}</p>
              <p className="mt-1 line-clamp-3 text-sm text-ink-2">
                {proposal.snapshot.description}
              </p>
            </div>
          )}
        </div>
      </StateShell>
    );
  }

  // Friendly State 6: Valid Pending Proposal
  const snapshot = proposal.snapshot;
  if (!snapshot) {
    return (
      <StateShell>
        <div className="panel p-8 text-center">
          <p className="text-ink-2">Unable to load proposal details.</p>
        </div>
      </StateShell>
    );
  }

  const costFormatted = formatMinorToCurrency(
    snapshot.cost_minor,
    snapshot.currency || "USD"
  );
  const budgetFormatted = snapshot.original_contract?.budget_minor
    ? formatMinorToCurrency(
        snapshot.original_contract.budget_minor,
        snapshot.currency || "USD"
      )
    : null;

  const handleDecisionSubmit = async (decision: "approved" | "rejected") => {
    if (!actorName.trim() || actorName.trim().length < 2) {
      setNameError("Please enter your full name (at least 2 characters).");
      return;
    }
    setNameError("");
    setActionError(null);
    setIsSubmitting(true);

    try {
      const res: SubmitDecisionResult = await submitClientDecisionAction({
        token,
        decision,
        actorName: actorName.trim(),
        notes: decision === "rejected" ? rejectNotes : undefined,
      });

      if (res.success || res.status === "already_decided") {
        setIsApproveOpen(false);
        setIsRejectOpen(false);
        setProposal({
          ...proposal,
          status: "already_decided",
          decision: res.decision || decision,
          decidedAt: res.decidedAt || new Date().toISOString(),
          actorName: res.actorName || actorName.trim(),
        });
      } else {
        setActionError(
          res.message || "Failed to submit decision. Please check the link and try again."
        );
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "An unexpected network error occurred.";
      setActionError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const terms = snapshot.terms_notes || snapshot.termsNotes || snapshot.disclaimer;
  const originalDeadline = snapshot.original_contract?.original_deadline;
  const openDecision = (open: (value: boolean) => void) => {
    setActionError(null);
    setNameError("");
    open(true);
  };

  return (
    <StateShell agencyName={proposal.agencyName} projectName={proposal.projectName}>
      <div className="space-y-8">
        {/* What is being asked */}
        <section className="enter">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="pending">Awaiting Client Sign-off</Badge>
            <Badge variant="info">Version {snapshot.version_number}</Badge>
            {proposal.expiresAt && (
              <span className="text-xs text-ink-2" suppressHydrationWarning>
                Expires on{" "}
                {new Date(proposal.expiresAt).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
            )}
          </div>
          <h1 className="mt-4 break-words text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-4xl">
            {snapshot.title}
          </h1>
          <p className="mt-3 whitespace-pre-line break-words text-base leading-relaxed text-ink-2 sm:text-lg">
            {snapshot.description}
          </p>
        </section>

        {/* What it changes: cost and date */}
        <section
          aria-label="Cost and schedule impact"
          className="panel enter overflow-hidden"
          style={{ "--i": 1 } as React.CSSProperties}
        >
          <div className="grid grid-cols-1 divide-y divide-divider md:grid-cols-2 md:divide-x md:divide-y-0">
            <div className="p-6">
              <h2 className="text-sm font-semibold text-ink-2">Additional Estimated Cost</h2>
              <p className="mt-2 break-words font-display text-4xl font-extrabold tracking-tight tabular-nums text-ink sm:text-5xl">
                {costFormatted}
              </p>
              {snapshot.pricing_method === "hourly" &&
                snapshot.estimated_hours &&
                snapshot.hourly_rate_minor && (
                  <p className="mt-2 text-sm tabular-nums text-ink-2">
                    {snapshot.estimated_hours} hrs ×{" "}
                    {formatMinorToCurrency(snapshot.hourly_rate_minor, snapshot.currency)}/hr
                  </p>
                )}
            </div>

            <div className="p-6">
              <h2 className="text-sm font-semibold text-ink-2">Proposed Deadline</h2>
              <p className="mt-2 font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                {snapshot.proposed_deadline
                  ? formatContractDate(snapshot.proposed_deadline)
                  : "No date change requested"}
              </p>
              <p className="mt-2 text-sm text-ink-2">
                Original Deadline:{" "}
                <span className="font-medium text-ink">
                  {originalDeadline ? formatContractDate(originalDeadline) : "Not specified"}
                </span>
              </p>
              <p className="mt-3 text-xs text-ink-3">
                Timelines take effect immediately upon client sign-off.
              </p>
            </div>
          </div>

          {budgetFormatted && (
            <div className="border-t border-divider px-6 py-5">
              <ScopeLine
                baselineMinor={snapshot.original_contract!.budget_minor!}
                approvedMinor={0}
                pendingMinor={snapshot.cost_minor}
                currency={snapshot.currency || "USD"}
                size="lg"
              />
              <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm text-ink-2">
                <li className="flex items-center gap-2">
                  <span aria-hidden="true" className="h-2 w-4 rounded-full bg-chart-baseline" />
                  Original Project Budget:{" "}
                  <span className="font-semibold tabular-nums text-ink">{budgetFormatted}</span>
                </li>
                <li className="flex items-center gap-2">
                  <span aria-hidden="true" className="scope-pending h-2 w-4 rounded-full" />
                  This estimate
                </li>
              </ul>
            </div>
          )}

          {/* MANDATORY DISCLAIMER LABEL */}
          <div className="flex items-start gap-2 border-t border-warning/25 bg-warning-soft px-6 py-3">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-warning-ink" aria-hidden="true" />
            <p className="text-sm font-medium text-warning-ink">
              Estimate, not a contract or legally binding quote
            </p>
          </div>
        </section>

        {/* Supporting detail */}
        {(snapshot.affected_deliverable || snapshot.reason || terms) && (
          <section className="space-y-4">
            <h2 className="text-lg font-bold text-ink">About this change</h2>
            <dl className="divide-y divide-divider border-y border-divider">
              {snapshot.affected_deliverable && (
                <div className="gap-6 py-3 sm:flex">
                  <dt className="shrink-0 text-sm font-semibold text-ink sm:w-44">
                    Affects Deliverable
                  </dt>
                  <dd className="min-w-0 break-words text-ink-2">
                    {snapshot.affected_deliverable.title}
                  </dd>
                </div>
              )}
              {snapshot.reason && (
                <div className="gap-6 py-3 sm:flex">
                  <dt className="shrink-0 text-sm font-semibold text-ink sm:w-44">
                    Context / Reason
                  </dt>
                  <dd className="min-w-0 whitespace-pre-line break-words text-ink-2">
                    {snapshot.reason}
                  </dd>
                </div>
              )}
              {terms && (
                <div className="gap-6 py-3 sm:flex">
                  <dt className="shrink-0 text-sm font-semibold text-ink sm:w-44">
                    Terms & Conditions
                  </dt>
                  <dd className="min-w-0 whitespace-pre-line break-words text-ink-2">{terms}</dd>
                </div>
              )}
            </dl>
          </section>
        )}

        {/* What happens after the client answers */}
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-ink">What happens next</h2>
          <ol className="space-y-3">
            {[
              "Approve or decline below, then confirm with your full name.",
              "Your answer is saved with the date and time. It cannot be changed from this link.",
              "Your service provider sees the answer. Only an approved change adds to the project's budget and deadline.",
            ].map((step, position) => (
              <li key={step} className="flex gap-3 text-ink-2">
                <span
                  aria-hidden="true"
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-soft text-xs font-bold text-brand-ink"
                >
                  {position + 1}
                </span>
                <span className="min-w-0">{step}</span>
              </li>
            ))}
          </ol>
        </section>

        {/* Decision */}
        <section className="panel p-5 shadow-lift sm:p-6">
          <h2 className="text-lg font-bold text-ink">Client Sign-off Decision</h2>
          <p className="mt-1 text-sm text-ink-2">
            Check the scope, cost, and deadline above before you record your decision.
          </p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <Button
              type="button"
              id="openApproveModalButton"
              size="lg"
              leftIcon={<CheckCircle2 className="h-5 w-5" aria-hidden="true" />}
              onClick={() => openDecision(setIsApproveOpen)}
              className="flex-1 whitespace-normal bg-success hover:bg-success/90 focus-visible:ring-success"
            >
              Approve Scope Modification
            </Button>
            <Button
              type="button"
              id="openRejectModalButton"
              variant="outline"
              size="lg"
              leftIcon={<XCircle className="h-5 w-5" aria-hidden="true" />}
              onClick={() => openDecision(setIsRejectOpen)}
            >
              Decline / Reject
            </Button>
          </div>
        </section>
      </div>

      {/* Confirmation Dialog: APPROVE */}
      <Dialog
        isOpen={isApproveOpen}
        onClose={() => !isSubmitting && setIsApproveOpen(false)}
        title="Approve Scope Modification"
        description="Please confirm your identity to sign off on this scope modification."
      >
        <div className="space-y-4">
          <div className="rounded-xl bg-surface-2/60 border border-line p-3.5 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-ink-2">Proposal Version:</span>
              <span className="font-semibold text-ink">
                Version {snapshot.version_number}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-2">Additional Cost:</span>
              <span className="font-bold text-ink">{costFormatted}</span>
            </div>
            {snapshot.proposed_deadline && (
              <div className="flex justify-between">
                <span className="text-ink-2">Revised Deadline:</span>
                <span className="font-medium text-ink">
                  {formatContractDate(snapshot.proposed_deadline)}
                </span>
              </div>
            )}
          </div>

          <div>
            <Label htmlFor="clientNameInput" required>
              Your Full Name
            </Label>
            <Input
              id="clientNameInput"
              name="name"
              type="text"
              autoComplete="name"
              value={actorName}
              onChange={(e) => {
                setActorName(e.target.value);
                if (nameError) setNameError("");
              }}
              placeholder="e.g. Sarah Jenkins…"
              required
              disabled={isSubmitting}
              autoFocus
              hasError={Boolean(nameError)}
              aria-describedby={nameError ? "clientNameInputError" : undefined}
            />
            {nameError && (
              <p id="clientNameInputError" role="alert" className="mt-1.5 text-sm font-medium text-danger-ink">
                {nameError}
              </p>
            )}
          </div>

          {actionError && (
            <div role="alert" className="rounded-xl border border-danger/25 bg-danger-soft p-3 text-sm text-danger-ink">
              {actionError}
            </div>
          )}

          <p className="text-xs text-ink-2 leading-relaxed">
            By confirming, you acknowledge that you are authorized on behalf of{" "}
            <strong>{proposal.clientName || "the client"}</strong> to approve this scope
            change and the associated financial/schedule adjustments.
          </p>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting}
            onClick={() => setIsApproveOpen(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            id="confirmApproveButton"
            isLoading={isSubmitting}
            onClick={() => handleDecisionSubmit("approved")}
            className="bg-success hover:bg-success/90 min-w-[130px]"
          >
            {isSubmitting ? "Recording…" : "Confirm Approval"}
          </Button>
        </DialogFooter>
      </Dialog>

      {/* Confirmation Dialog: REJECT */}
      <Dialog
        isOpen={isRejectOpen}
        onClose={() => !isSubmitting && setIsRejectOpen(false)}
        title="Decline Scope Modification"
        description="Please provide your name to record this rejection."
      >
        <div className="space-y-4">
          <div className="rounded-xl bg-surface-2/60 border border-line p-3.5 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-ink-2">Proposal Version:</span>
              <span className="font-semibold text-ink">
                Version {snapshot.version_number}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-2">Estimated Cost:</span>
              <span className="font-bold text-ink">{costFormatted}</span>
            </div>
          </div>

          <div>
            <Label htmlFor="clientRejectNameInput" required>
              Your Full Name
            </Label>
            <Input
              id="clientRejectNameInput"
              name="name"
              type="text"
              autoComplete="name"
              value={actorName}
              onChange={(e) => {
                setActorName(e.target.value);
                if (nameError) setNameError("");
              }}
              placeholder="e.g. Sarah Jenkins…"
              required
              disabled={isSubmitting}
              autoFocus
              hasError={Boolean(nameError)}
              aria-describedby={nameError ? "clientRejectNameInputError" : undefined}
            />
            {nameError && (
              <p id="clientRejectNameInputError" role="alert" className="mt-1.5 text-sm font-medium text-danger-ink">
                {nameError}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="clientRejectNotesInput">Reason for declining (optional)</Label>
            <Textarea
              id="clientRejectNotesInput"
              name="notes"
              rows={3}
              value={rejectNotes}
              onChange={(e) => setRejectNotes(e.target.value)}
              placeholder="Let the agency know why you are declining…"
              disabled={isSubmitting}
            />
          </div>

          {actionError && (
            <div role="alert" className="rounded-xl border border-danger/25 bg-danger-soft p-3 text-sm text-danger-ink">
              {actionError}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting}
            onClick={() => setIsRejectOpen(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            id="confirmRejectButton"
            variant="danger"
            isLoading={isSubmitting}
            onClick={() => handleDecisionSubmit("rejected")}
            className="min-w-[130px]"
          >
            {isSubmitting ? "Recording…" : "Confirm Rejection"}
          </Button>
        </DialogFooter>
      </Dialog>
    </StateShell>
  );
}

/**
 * Client portal wrapper. No agency navigation, layout, or sidebar.
 */
function StateShell({
  agencyName,
  projectName,
  children,
}: {
  agencyName?: string;
  projectName?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <a href="#proposal" className="skip-to-content">
        Skip to the proposal
      </a>
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand text-on-brand">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-sm font-bold text-ink">Client Approval Portal</p>
              <p className="text-xs text-ink-3" translate="no">
                ScopeGuard
              </p>
            </div>
          </div>
          <ThemeSwitcher className="shrink-0" />
        </div>
      </header>

      <main id="proposal" className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        {(agencyName || projectName) && (
          <dl className="mb-8 flex flex-wrap gap-x-10 gap-y-3 text-sm">
            {agencyName && (
              <div className="min-w-0">
                <dt className="text-ink-3">Presented by</dt>
                <dd className="mt-0.5 flex items-center gap-1.5 font-semibold text-ink">
                  <Building2 className="h-4 w-4 shrink-0 text-ink-3" aria-hidden="true" />
                  <span className="min-w-0 break-words">{agencyName}</span>
                </dd>
              </div>
            )}
            {projectName && (
              <div className="min-w-0">
                <dt className="text-ink-3">Project</dt>
                <dd className="mt-0.5 break-words font-semibold text-ink">{projectName}</dd>
              </div>
            )}
          </dl>
        )}
        {children}
      </main>

      <footer className="pb-safe mx-auto w-full max-w-3xl px-4 sm:px-6">
        <p className="border-t border-line pt-5 text-center text-xs text-ink-3">
          Secure client sign-off by ScopeGuard. Decisions are recorded with a timestamp.
        </p>
      </footer>
    </div>
  );
}
