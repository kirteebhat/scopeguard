"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { MemberRole } from "@/lib/supabase/database.types";
import { sendInvitationsAction, BulkInviteActionState } from "@/app/actions/invitations";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";
import { Dialog } from "@/components/ui/Dialog";
import { FormField } from "@/components/ui/FormField";
import { Badge } from "@/components/ui/Badge";
import {
  UserPlus,
  Eye,
  Send,
  Copy,
  Check,
  AlertCircle,
  CheckCircle2,
  Shield,
  UserCheck,
} from "lucide-react";
import { renderInvitationEmailHtml } from "@/lib/email/templates/invitation";
import { usePendingAction } from "@/lib/use-pending-action";

interface InviteMemberCardProps {
  currentUserRole: MemberRole;
  currentUserName: string;
  workspaceName: string;
}

export function InviteMemberCard({
  currentUserRole,
  currentUserName,
  workspaceName,
}: InviteMemberCardProps) {
  const [emails, setEmails] = useState("");
  const [role, setRole] = useState<"manager" | "member">("member");
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isPending, runAction] = usePendingAction();
  const [state, setState] = useState<BulkInviteActionState | null>(null);
  const [copiedLink, setCopiedLink] = useState<string | null>(null);

  const isOwner = currentUserRole === "owner";
  const router = useRouter();

  const handleCopyLink = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(url);
      setTimeout(() => setCopiedLink(null), 3000);
    } catch {
      // Fallback
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("emails", emails);
    formData.append("role", role);

    runAction(async () => {
      const res = await sendInvitationsAction(null, formData);
      setState(res);
      if (res.success || res.results?.some((r) => r.inviteUrl)) {
        if (res.success) {
          setEmails("");
        }
        router.refresh();
      }
    });
  };

  // Sample props for preview dialog
  const previewHtml = renderInvitationEmailHtml({
    inviterName: currentUserName,
    workspaceName,
    role,
    inviteUrl: "https://scopeguard.agency/invite/sample_preview_token_12345",
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  });

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle as="h2" className="text-sm font-semibold flex items-center justify-between text-ink">
            <span className="flex items-center gap-2">
              <UserPlus aria-hidden="true" className="w-4 h-4 text-brand" />
              Invite Team Members
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsPreviewOpen(true)}
              className="text-xs gap-1.5"
            >
              <Eye aria-hidden="true" className="w-3.5 h-3.5" />
              Preview Email
            </Button>
          </CardTitle>
          <CardDescription className="text-xs text-ink-2">
            Invite colleagues to collaborate in your workspace. Recipients receive a secure link to join.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {/* General Banner Result */}
            {state?.message && (
              <div
                role="status"
                aria-live="polite"
                className={`p-3.5 rounded-xl text-xs flex items-start gap-2.5 ${
                  state.success
                    ? "bg-success-soft border border-success/25 text-success-ink"
                    : "bg-danger-soft border border-danger/25 text-danger-ink"
                }`}
              >
                {state.success ? (
                  <CheckCircle2 aria-hidden="true" className="w-4 h-4 text-success shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle aria-hidden="true" className="w-4 h-4 text-danger shrink-0 mt-0.5" />
                )}
                <span className="leading-relaxed font-medium">{state.message}</span>
              </div>
            )}

            {/* Email Input */}
            <FormField
              label="Email addresses"
              htmlFor="invite-emails"
              required
              hint="Enter one or multiple email addresses separated by commas, spaces, or new lines (up to 10 per batch)."
              error={state?.fieldErrors?.emails?.[0]}
            >
              <Textarea
                id="invite-emails"
                name="emails"
                value={emails}
                onChange={(e) => setEmails(e.target.value)}
                placeholder="colleague@agency.com, lead@agency.com"
                rows={3}
                disabled={isPending}
                required
                className="font-mono text-xs"
              />
            </FormField>

            {/* Role Selection */}
            <div>
              <label className="text-xs font-semibold text-ink-2 block mb-2">
                Workspace Role
              </label>

              {isOwner ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Member Role Option */}
                  <label
                    className={`relative flex items-start p-3.5 rounded-xl border cursor-pointer transition-[border-color,background-color] ${
                      role === "member"
                        ? "border-brand bg-brand-soft/40 ring-1 ring-brand"
                        : "border-line hover:border-line-strong/70 bg-surface"
                    }`}
                  >
                    <input
                      type="radio"
                      name="role"
                      value="member"
                      checked={role === "member"}
                      onChange={() => setRole("member")}
                      disabled={isPending}
                      className="sr-only"
                    />
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 font-medium text-xs text-ink">
                        <UserCheck aria-hidden="true" className="w-3.5 h-3.5 text-ink-2" />
                        Member
                      </div>
                      <p className="text-xs text-ink-2 leading-normal">
                        Can view assigned projects and draft change requests. Cannot publish proposals or view billing.
                      </p>
                    </div>
                  </label>

                  {/* Manager Role Option */}
                  <label
                    className={`relative flex items-start p-3.5 rounded-xl border cursor-pointer transition-[border-color,background-color] ${
                      role === "manager"
                        ? "border-brand bg-brand-soft/40 ring-1 ring-brand"
                        : "border-line hover:border-line-strong/70 bg-surface"
                    }`}
                  >
                    <input
                      type="radio"
                      name="role"
                      value="manager"
                      checked={role === "manager"}
                      onChange={() => setRole("manager")}
                      disabled={isPending}
                      className="sr-only"
                    />
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 font-medium text-xs text-ink">
                        <Shield aria-hidden="true" className="w-3.5 h-3.5 text-brand" />
                        Manager
                      </div>
                      <p className="text-xs text-ink-2 leading-normal">
                        Operational lead: can create projects, adjust budgets, and publish client proposals.
                      </p>
                    </div>
                  </label>
                </div>
              ) : (
                /* Manager View: Locked to Member only */
                <div className="p-3 rounded-xl bg-surface-2/60 border border-line text-xs flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <UserCheck aria-hidden="true" className="w-4 h-4 text-ink-2" />
                    <div>
                      <span className="font-semibold text-ink">Member</span>
                      <p className="text-xs text-ink-2">
                        Technical contributors and designers drafting change requests.
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-ink-3 bg-line/60 px-2 py-0.5 rounded font-medium">
                    Owner required for Manager role
                  </span>
                </div>
              )}
            </div>

            {/* Submit Action */}
            <div className="flex items-center justify-end pt-2">
              <Button
                type="submit"
                variant="primary"
                isLoading={isPending}
                disabled={isPending || !emails.trim()}
                className="gap-2 text-xs"
              >
                <Send aria-hidden="true" className="w-3.5 h-3.5" />
                {isPending ? "Sending Invitations…" : "Send Invitations"}
              </Button>
            </div>

            {/* Per-Email Dispatch Results */}
            {state?.results && state.results.length > 0 && (
              <div className="mt-4 pt-4 border-t border-divider space-y-2">
                <p className="text-xs font-semibold text-ink-2">Dispatch Details</p>
                <div className="divide-y divide-divider border border-line rounded-xl overflow-hidden bg-surface-2/40">
                  {state.results.map((res, idx) => (
                    <div
                      key={idx}
                      className="p-3 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-mono text-ink truncate">{res.email}</span>
                        {res.status === "sent" && (
                          <Badge variant="success" className="text-xs">
                            Sent
                          </Badge>
                        )}
                        {res.status === "not_configured" && (
                          <Badge variant="warning" className="text-xs">
                            Email Not Configured
                          </Badge>
                        )}
                        {res.status === "already_member" && (
                          <Badge variant="default" className="text-xs">
                            Already Member
                          </Badge>
                        )}
                        {res.status === "already_invited" && (
                          <Badge variant="pending" className="text-xs">
                            Pending Invite Exists
                          </Badge>
                        )}
                        {res.status === "failed" && (
                          <Badge variant="error" className="text-xs">
                            Failed
                          </Badge>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {res.message && (
                          <span className="text-xs text-ink-2">{res.message}</span>
                        )}
                        {res.inviteUrl && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => handleCopyLink(res.inviteUrl!)}
                            className="text-xs h-7 gap-1 px-2 font-mono"
                          >
                            {copiedLink === res.inviteUrl ? (
                              <>
                                <Check aria-hidden="true" className="w-3 h-3 text-success" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy aria-hidden="true" className="w-3 h-3" />
                                Copy Link
                              </>
                            )}
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </form>
        </CardContent>
      </Card>

      {/* Email Preview Modal */}
      <Dialog
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        title="Invitation Email Preview"
        description={`This is the exact email that will be dispatched to invited team members from ${workspaceName}.`}
        className="max-w-2xl"
      >
        <div className="space-y-4">
          <div className="p-3 rounded-lg bg-surface-2 text-ink-2 text-xs font-mono border border-line">
            <strong>Subject:</strong> {currentUserName} invited you to join {workspaceName} on ScopeGuard
          </div>
          <div
            className="border border-line rounded-xl overflow-hidden bg-surface-2/60 max-h-[500px] overflow-y-auto"
            dangerouslySetInnerHTML={{ __html: previewHtml }}
          />
          <div className="flex justify-end pt-2">
            <Button variant="outline" size="sm" onClick={() => setIsPreviewOpen(false)}>
              Close Preview
            </Button>
          </div>
        </div>
      </Dialog>
    </>
  );
}
