"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import type { ChangeRequestDetail } from "@/lib/data/change-requests";
import { formatMinorToCurrency } from "@/lib/domain/money";
import { ProposalPreviewModal } from "./ProposalPreviewModal";
import { PublishedLinkDialog } from "./PublishedLinkDialog";
import { ChangeRequestStatusStepper } from "./ChangeRequestStatusStepper";
import {
  regenerateApprovalTokenAction,
  reviseChangeRequestAction,
  withdrawChangeRequestAction,
} from "@/app/actions/change-requests";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Dialog, DialogFooter } from "@/components/ui/Dialog";
import {
  Lock,
  Eye,
  History,
  Link2,
  Edit3,
  XCircle,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  User,
  Send,
} from "lucide-react";

import { ActivityFeed } from "@/components/activity/ActivityFeed";
import type { ActivityLogItem } from "@/lib/data/activity";
import { SendProposalModal } from "./SendProposalModal";
import { ProposalEmailHistory } from "./ProposalEmailHistory";
import { endSentence } from "@/lib/utils";
import { useFollowUps } from "@/lib/use-pending-action";

interface ChangeRequestReadOnlyDetailProps {
  changeRequest: ChangeRequestDetail;
  userRole: "owner" | "manager" | "member";
  activities?: ActivityLogItem[];
}

export function ChangeRequestReadOnlyDetail({
  changeRequest,
  userRole,
  activities,
}: ChangeRequestReadOnlyDetailProps) {
  const router = useRouter();
  const followUp = useFollowUps();
  /** A refresh that also reaches the screen in production (see lib/use-pending-action). */
  const refreshPage = () => {
    router.refresh();
    followUp();
  };
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isSendModalOpen, setIsSendModalOpen] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [isRevising, setIsRevising] = useState(false);
  const [isWithdrawing, setIsWithdrawing] = useState(false);

  const [showReviseConfirm, setShowReviseConfirm] = useState(false);
  const [showWithdrawConfirm, setShowWithdrawConfirm] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [publishedLink, setPublishedLink] = useState<{
    shareUrl: string;
    rawToken?: string;
    expiresAt: string;
  } | null>(null);

  const { project, versions } = changeRequest;

  const formattedCost = formatMinorToCurrency(changeRequest.costMinor, project.currency);
  const formattedRate = changeRequest.hourlyRateMinor
    ? formatMinorToCurrency(changeRequest.hourlyRateMinor, project.currency)
    : "—";

  const getStatusBadge = () => {
    switch (changeRequest.status) {
      case "pending_approval":
        return <Badge variant="pending">Pending Approval</Badge>;
      case "approved":
        return <Badge variant="approved">Approved</Badge>;
      case "rejected":
        return <Badge variant="rejected">Rejected</Badge>;
      case "withdrawn":
        return <Badge variant="withdrawn">Withdrawn</Badge>;
      default:
        return <Badge variant="default">{changeRequest.status}</Badge>;
    }
  };

  const getBannerMessage = () => {
    switch (changeRequest.status) {
      case "pending_approval":
        return {
          title: "Proposal Locked for Approval",
          text: "This proposal has been published and is currently awaiting client sign-off. To modify scope or pricing, use Revise Proposal to return it to draft and revoke the active client token.",
        };
      case "approved":
        return {
          title: "Approved Contractual Scope",
          text: "This change request was approved by the client and is now permanently immutable. Project budget and timeline parameters reflect this addition.",
        };
      case "rejected":
        return {
          title: "Proposal Rejected",
          text: "The client declined this proposal. It remains permanently archived in project history.",
        };
      case "withdrawn":
        return {
          title: "Proposal Withdrawn",
          text: "This proposal was withdrawn by the agency prior to client decision.",
        };
      default:
        return null;
    }
  };

  const getNextActionPrompt = () => {
    switch (changeRequest.status) {
      case "pending_approval":
        return {
          badge: "Awaiting Client Sign-Off",
          title: "Share Link & Await Decision",
          text: "Share the active approval link with your client. If scope changed before approval, click 'Revise Proposal' to return to draft without breaking version history.",
        };
      case "approved":
        return {
          badge: "Scope Incorporated",
          title: "Proceed with Approved Work",
          text: "Client sign-off secured! This addition is now part of the active contract baseline. You can safely execute the requested deliverables.",
        };
      case "rejected":
        return {
          badge: "Proposal Declined",
          title: "Scope Request Closed",
          text: "The client declined this proposal. Do not proceed with unapproved deliverables unless a new proposal is negotiated.",
        };
      case "withdrawn":
        return {
          badge: "Proposal Cancelled",
          title: "Withdrawn by Agency",
          text: "This proposal was cancelled by your agency. You may create a fresh proposal if scope requirements resurface.",
        };
      default:
        return null;
    }
  };

  const banner = getBannerMessage();
  const nextAction = getNextActionPrompt();

  const handleRegenerateLink = async () => {
    setIsRegenerating(true);
    setErrorMessage(null);
    try {
      const res = await regenerateApprovalTokenAction(changeRequest.id);
      if (!res.success || !res.data) {
        setErrorMessage(res.message || "Failed to regenerate approval link");
        setIsRegenerating(false);
        return;
      }
      setPublishedLink({
        shareUrl: res.data.shareUrl,
        rawToken: res.data.rawToken,
        expiresAt: res.data.expiresAt,
      });
    } catch (err: unknown) {
      const errorMsg =
        err instanceof Error ? err.message : "Failed to regenerate approval link";
      setErrorMessage(errorMsg);
    } finally {
      setIsRegenerating(false);
    }
  };

  const handleReviseConfirm = async () => {
    setIsRevising(true);
    setErrorMessage(null);
    try {
      const res = await reviseChangeRequestAction(changeRequest.id);
      if (!res.success) {
        setErrorMessage(res.message || "Failed to revise proposal");
        setIsRevising(false);
        return;
      }
      setShowReviseConfirm(false);
      refreshPage();
    } catch (err: unknown) {
      const errorMsg =
        err instanceof Error ? err.message : "Failed to revise proposal";
      setErrorMessage(errorMsg);
    } finally {
      setIsRevising(false);
    }
  };

  const handleWithdrawConfirm = async () => {
    setIsWithdrawing(true);
    setErrorMessage(null);
    try {
      const res = await withdrawChangeRequestAction(changeRequest.id);
      if (!res.success) {
        setErrorMessage(res.message || "Failed to withdraw proposal");
        setIsWithdrawing(false);
        return;
      }
      setShowWithdrawConfirm(false);
      refreshPage();
    } catch (err: unknown) {
      const errorMsg =
        err instanceof Error ? err.message : "Failed to withdraw proposal";
      setErrorMessage(errorMsg);
    } finally {
      setIsWithdrawing(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        backHref={`/projects/${project.id}/changes`}
        backLabel="Back to Change Requests"
        title={changeRequest.title}
        badge={getStatusBadge()}
        description={endSentence(`${project.name}, for ${project.clientName}`)}
        actions={
          <Button
            variant="outline"
            leftIcon={<Eye className="w-4 h-4" aria-hidden="true" />}
            onClick={() => setIsPreviewOpen(true)}
            id="viewClientProposalButton"
          >
            Preview Client View
          </Button>
        }
      />

      {/* Workflow Status Stepper */}
      <ChangeRequestStatusStepper
        status={changeRequest.status}
        currentVersion={changeRequest.currentVersion}
        decidedAt={versions[0]?.decidedAt}
        decidedByActor={versions[0]?.decidedByActor}
      />

      {/* Error alert if any */}
      {errorMessage && (
        <div
          role="alert"
          className="p-3.5 rounded-xl bg-danger-soft border border-danger/25 text-danger-ink text-xs flex items-center justify-between"
        >
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            className="text-danger hover:text-danger-ink font-bold ml-2"
          >
            ✕
          </button>
        </div>
      )}

      {/* Where the request stands, and what to do about it */}
      {(banner || nextAction) && (
        <div className="panel overflow-hidden">
          {banner && (
            <div role="status" className="flex items-start gap-3.5 p-5 sm:px-6">
              <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-deep text-on-deep">
                <Lock aria-hidden="true" className="h-4 w-4" />
              </span>
              <div>
                <p className="text-base font-bold text-ink">{banner.title}</p>
                <p className="mt-0.5 max-w-3xl text-sm leading-relaxed text-ink-2">{banner.text}</p>
              </div>
            </div>
          )}
          {nextAction && (
            <div className="border-t border-divider bg-brand-soft/50 px-5 py-4 sm:px-6">
              <p className="text-xs font-semibold text-brand-ink">{nextAction.badge}</p>
              <h2 className="text-sm font-semibold text-ink">{nextAction.title}</h2>
              <p className="mt-0.5 max-w-3xl text-sm text-ink-2">{nextAction.text}</p>
            </div>
          )}
        </div>
      )}

      {/* Workflow Action Bar (governed by state machine) */}
      {changeRequest.status === "pending_approval" && (
        <div
          className="panel flex flex-col gap-4 p-5 sm:px-6"
          id="pendingWorkflowBar"
        >
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="headline text-base text-ink">
                Proposal Decision Pending (Version {changeRequest.currentVersion || 1})
              </h2>
              <Badge variant="pending">Active Client Token</Badge>
            </div>
            <p className="text-sm text-ink-2 mt-0.5">
              Client approval link is active. If needed, you can revoke and generate a new link or revise back to draft.
            </p>
          </div>

          {userRole === "member" ? (
            <span className="text-xs text-ink-3 italic">
              Only workspace owners and managers can revise, withdraw, or regenerate links.
            </span>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => setIsSendModalOpen(true)}
                disabled={isRegenerating || isRevising || isWithdrawing}
                leftIcon={<Send aria-hidden="true" className="w-3.5 h-3.5" />}
                id="sendProposalToClientButton"
              >
                Send to Client
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleRegenerateLink}
                isLoading={isRegenerating}
                disabled={isRegenerating || isRevising || isWithdrawing}
                leftIcon={<Link2 aria-hidden="true" className="w-3.5 h-3.5 text-brand" />}
                id="regenerateApprovalLinkButton"
              >
                Revoke & Generate New Link
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowReviseConfirm(true)}
                disabled={isRegenerating || isRevising || isWithdrawing}
                leftIcon={<Edit3 aria-hidden="true" className="w-3.5 h-3.5 text-warning-ink" />}
                id="reviseProposalButton"
              >
                Revise Proposal
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowWithdrawConfirm(true)}
                disabled={isRegenerating || isRevising || isWithdrawing}
                leftIcon={<XCircle aria-hidden="true" className="w-3.5 h-3.5 text-danger" />}
                className="hover:text-danger-ink hover:border-danger/45"
                id="withdrawProposalButton"
              >
                Withdraw Proposal
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-3">
        {/* Left Column: Scope Details & Version History */}
        <div className="min-w-0 space-y-5 xl:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Proposal details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="text-xs font-semibold text-ink-3">Scope Description</h3>
                <p className="mt-1.5 max-w-prose whitespace-pre-wrap break-words text-base leading-relaxed text-ink">
                  {changeRequest.description}
                </p>
              </div>

              {changeRequest.reason && (
                <div>
                  <h3 className="text-xs font-semibold text-ink-3">Reason for Adjustment</h3>
                  <p className="mt-1.5 max-w-prose break-words text-sm leading-relaxed text-ink-2">
                    {changeRequest.reason}
                  </p>
                </div>
              )}

              {changeRequest.deliverableTitle && (
                <div>
                  <h3 className="text-xs font-semibold text-ink-3">Affected Milestone Deliverable</h3>
                  <p className="mt-1.5 inline-block rounded-lg bg-brand-soft px-3 py-1.5 text-sm font-semibold text-brand-ink">
                    {changeRequest.deliverableTitle}
                  </p>
                </div>
              )}

              {changeRequest.internalNotes && (
                <div className="rounded-xl border border-dashed border-warning/50 bg-warning-soft/50 p-4">
                  <p className="flex flex-wrap items-center gap-1.5 text-sm font-semibold text-warning-ink">
                    <Lock className="h-4 w-4" aria-hidden="true" />
                    <span>Internal Agency Notes</span>
                    <span className="text-xs font-normal">(Never visible to client)</span>
                  </p>
                  <p className="mt-1.5 whitespace-pre-wrap break-words text-sm text-ink">{changeRequest.internalNotes}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Immutable Versions Snapshots & History Timeline */}
          {versions.length > 0 && (
            <Card id="versionHistoryCard">
              <CardHeader>
                <CardTitle className="text-sm font-semibold text-ink flex items-center gap-2">
                  <History aria-hidden="true" className="w-4 h-4 text-brand" />
                  Version History Timeline
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {versions.map((ver, idx) => {
                  const isCurrent = ver.versionNumber === changeRequest.currentVersion;
                  const isPendingVer =
                    changeRequest.status === "pending_approval" && isCurrent;

                  return (
                    <div
                      key={ver.id}
                      style={{ "--i": idx } as React.CSSProperties}
                      className="enter flex flex-col justify-between gap-3 rounded-xl border border-line bg-surface-2/40 p-4 text-xs sm:flex-row sm:items-center"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-ink">
                            Version {ver.versionNumber}
                          </span>

                          {ver.decision === "approved" && (
                            <Badge variant="approved">
                              Approved {ver.decidedByActor ? `by ${ver.decidedByActor}` : ""}
                            </Badge>
                          )}
                          {ver.decision === "rejected" && (
                            <Badge variant="rejected">
                              Rejected {ver.decidedByActor ? `by ${ver.decidedByActor}` : ""}
                            </Badge>
                          )}
                          {!ver.decision && isPendingVer && (
                            <Badge variant="pending">Awaiting Client Sign-off</Badge>
                          )}
                          {!ver.decision && !isPendingVer && (
                            <Badge variant="default" className="text-ink-2 bg-line">
                              Superseded / Revoked
                            </Badge>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-2">
                          <span className="flex items-center gap-1" suppressHydrationWarning>
                            <Calendar aria-hidden="true" className="w-3 h-3" />
                            Published {new Date(ver.createdAt).toLocaleDateString()}
                          </span>
                          {ver.publisherName && (
                            <span className="flex items-center gap-1">
                              <User aria-hidden="true" className="w-3 h-3" />
                              By {ver.publisherName}
                            </span>
                          )}
                          {ver.decidedAt && (
                            <span className="flex items-center gap-1 text-ink-2" suppressHydrationWarning>
                              <CheckCircle2 aria-hidden="true" className="w-3 h-3 text-success" />
                              Decided {new Date(ver.decidedAt).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="text-left sm:text-right shrink-0">
                        <span className="font-bold text-ink block text-sm">
                          {formatMinorToCurrency(ver.costMinor, ver.currency)}
                        </span>
                        <span className="text-xs text-ink-2">
                          {ver.proposedDeadline ? `Due ${ver.proposedDeadline}` : "No deadline shift"}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Column: Terms Summary */}
        <div className="min-w-0 space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>
                {changeRequest.status === "approved" ? "Agreed Terms Summary" : "Terms Summary"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-ink-2">Total Additional Cost:</p>
              <p className="text-4xl font-medium tracking-[-0.03em] tabular-nums text-ink">
                {formattedCost}
              </p>
              <dl className="mt-5 divide-y divide-divider border-t border-divider text-sm">
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-ink-2">Pricing Method:</dt>
                  <dd className="font-semibold capitalize text-ink">{changeRequest.pricingMethod}</dd>
                </div>
                {changeRequest.pricingMethod === "hourly" && (
                  <>
                    <div className="flex justify-between gap-4 py-2.5">
                      <dt className="text-ink-2">Estimated Effort:</dt>
                      <dd className="font-semibold text-ink">{changeRequest.estimatedHours} hours</dd>
                    </div>
                    <div className="flex justify-between gap-4 py-2.5">
                      <dt className="text-ink-2">Hourly Rate:</dt>
                      <dd className="font-semibold tabular-nums text-ink">{formattedRate}</dd>
                    </div>
                  </>
                )}
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-ink-2">Target Deadline:</dt>
                  <dd className="font-semibold tabular-nums text-ink">
                    {changeRequest.proposedDeadline || project.originalDeadline}
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          {/* Proposal Email Delivery History */}
          <ProposalEmailHistory
            changeRequestId={changeRequest.id}
            userRole={userRole}
          />
        </div>
      </div>

      {/* Change Request Audit Trail Feed */}
      <ActivityFeed activities={activities || []} title="Proposal Audit & Activity Trail" />

      {/* Proposal Preview Modal */}
      <ProposalPreviewModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        projectName={project.name}
        clientName={project.clientName}
        currency={project.currency}
        title={changeRequest.title}
        description={changeRequest.description}
        reason={changeRequest.reason}
        deliverableTitle={changeRequest.deliverableTitle}
        pricingMethod={changeRequest.pricingMethod}
        hours={changeRequest.estimatedHours || 0}
        rateMinor={changeRequest.hourlyRateMinor || 0}
        costMinor={changeRequest.costMinor}
        originalBudgetMinor={project.budgetMinor}
        originalDeadline={project.originalDeadline}
        proposedDeadline={changeRequest.proposedDeadline}
        deltaDays={0}
      />

      {/* Regenerated / Fresh Approval Link Dialog */}
      {publishedLink && (
        <PublishedLinkDialog
          isOpen={true}
          onClose={() => setPublishedLink(null)}
          shareUrl={publishedLink.shareUrl}
          expiresAt={publishedLink.expiresAt}
          versionNumber={changeRequest.currentVersion || undefined}
          title="New Approval Link Generated"
          changeRequestId={changeRequest.id}
          rawToken={publishedLink.rawToken}
          projectName={project.name}
          changeRequestTitle={changeRequest.title}
          changeRequestDescription={changeRequest.description}
          additionalCostFormatted={formattedCost}
          currency={project.currency}
          proposedDeadline={changeRequest.proposedDeadline}
          clientContactEmail={project.clientContactEmail}
          clientContactName={project.clientContactName}
        />
      )}

      {/* Revise Confirmation Dialog */}
      <Dialog
        isOpen={showReviseConfirm}
        onClose={() => setShowReviseConfirm(false)}
        title="Revise Proposal?"
        description="Reverting this proposal to draft will revoke the active client approval link."
      >
        <div className="space-y-3 text-xs text-ink-2">
          <p>
            Any client attempting to access the existing sign-off link will see that it has
            been revoked.
          </p>
          <p>
            When you complete your edits and publish again, ScopeGuard will increment the
            version counter to <strong>Version {(changeRequest.currentVersion || 1) + 1}</strong> and
            generate a fresh approval link.
          </p>
        </div>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => setShowReviseConfirm(false)}
            disabled={isRevising}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="primary"
            onClick={handleReviseConfirm}
            isLoading={isRevising}
            id="confirmReviseButton"
          >
            Confirm Revision
          </Button>
        </DialogFooter>
      </Dialog>

      {/* Withdraw Confirmation Dialog */}
      <Dialog
        isOpen={showWithdrawConfirm}
        onClose={() => setShowWithdrawConfirm(false)}
        title="Withdraw Proposal?"
        description="Withdrawing is a terminal action and cannot be reversed."
      >
        <div className="space-y-3 text-xs text-ink-2">
          <div className="p-3 rounded-lg bg-danger-soft border border-danger/25 text-danger-ink flex items-start gap-2">
            <AlertTriangle aria-hidden="true" className="w-4 h-4 text-danger shrink-0 mt-0.5" />
            <span>
              All active client links will be permanently revoked immediately. This proposal
              will be marked as withdrawn and cannot be reopened.
            </span>
          </div>
          <p>Are you sure you want to withdraw this change proposal?</p>
        </div>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => setShowWithdrawConfirm(false)}
            disabled={isWithdrawing}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="danger"
            onClick={handleWithdrawConfirm}
            isLoading={isWithdrawing}
            id="confirmWithdrawButton"
          >
            Withdraw Proposal
          </Button>
        </DialogFooter>
      </Dialog>

      {/* Send Proposal to Client Modal */}
      <SendProposalModal
        isOpen={isSendModalOpen}
        onClose={() => setIsSendModalOpen(false)}
        changeRequestId={changeRequest.id}
        projectName={project.name}
        workspaceName=""
        changeRequestTitle={changeRequest.title}
        changeRequestDescription={changeRequest.description}
        additionalCostFormatted={formattedCost}
        currency={project.currency}
        versionNumber={changeRequest.currentVersion || 1}
        originalDeadline={project.originalDeadline}
        proposedDeadline={changeRequest.proposedDeadline}
        defaultRecipientEmail={project.clientContactEmail}
        defaultRecipientName={project.clientContactName}
        mode="regenerate_link"
        onSuccess={() => {
          refreshPage();
        }}
      />
    </div>
  );
}
