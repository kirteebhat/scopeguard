"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { PublicInvitationData } from "@/lib/data/invitations";
import { acceptInvitationAction } from "@/app/actions/invitations";
import { logoutAction } from "@/app/actions/auth";
import { Card, CardHeader, CardDescription, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import {
  Shield,
  UserCheck,
  CheckCircle2,
  AlertCircle,
  Clock,
  LogIn,
  UserPlus,
  ArrowRight,
  LogOut,
  Building,
  Mail,
  Calendar,
} from "lucide-react";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { usePendingAction } from "@/lib/use-pending-action";

interface InviteAcceptViewProps {
  token: string;
  invitation: PublicInvitationData | null;
  currentUser: {
    id: string;
    email: string;
  } | null;
}

export function InviteAcceptView({
  token,
  invitation,
  currentUser,
}: InviteAcceptViewProps) {
  const router = useRouter();
  const [isPending, runAction] = usePendingAction();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  // 1. Invalid or Not Found Token State
  if (!invitation) {
    return (
      <Card className="shadow-lift">
        <CardHeader className="text-center pb-2">
          <div className="w-12 h-12 rounded-full bg-danger-soft text-danger flex items-center justify-center mx-auto mb-3">
            <AlertCircle aria-hidden="true" className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-ink">
            Invalid Invitation Link
          </h1>
          <CardDescription>
            This invitation link is not valid or has been deleted.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 pt-2">
          <p className="text-sm text-ink-2 text-center leading-relaxed">
            Please check the URL from your email or contact the administrator who invited you to request a fresh invitation link.
          </p>
          <div className="flex justify-center pt-2">
            <ButtonLink
              href="/login"
              variant="primary"
              size="sm"
             
            >
              <LogIn aria-hidden="true" className="w-3.5 h-3.5" />
              Return to Sign In
            </ButtonLink>
          </div>
        </CardContent>
      </Card>
    );
  }

  // 2. Expired State
  if (invitation.status === "expired") {
    return (
      <Card className="shadow-lift">
        <CardHeader className="text-center pb-2">
          <div className="w-12 h-12 rounded-full bg-warning-soft text-warning-ink flex items-center justify-center mx-auto mb-3">
            <Clock aria-hidden="true" className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-ink">
            Invitation Expired
          </h1>
          <CardDescription>
            This invitation link has passed its 7-day expiration period.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 pt-2">
          <div className="p-3.5 rounded-xl bg-surface-2/60 border border-line text-sm text-ink-2 space-y-1">
            <p>
              <strong>Workspace:</strong> {invitation.workspaceName}
            </p>
            <p suppressHydrationWarning>
              <strong>Expired On:</strong>{" "}
              {new Date(invitation.expiresAt).toLocaleDateString(undefined, {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>
          <p className="text-sm text-ink-2 text-center leading-relaxed">
            Please reach out to <strong className="text-ink">{invitation.inviterName}</strong> or an administrator at{" "}
            <strong className="text-ink">{invitation.workspaceName}</strong> to request a new invitation link.
          </p>
          <div className="flex justify-center pt-2">
            <ButtonLink href="/login" variant="outline" size="sm">
              Go to Sign In
            </ButtonLink>
          </div>
        </CardContent>
      </Card>
    );
  }

  // 3. Revoked State
  if (invitation.status === "revoked") {
    return (
      <Card className="shadow-lift">
        <CardHeader className="text-center pb-2">
          <div className="w-12 h-12 rounded-full bg-danger-soft text-danger flex items-center justify-center mx-auto mb-3">
            <AlertCircle aria-hidden="true" className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-ink">
            Invitation Revoked
          </h1>
          <CardDescription>
            This invitation has been cancelled by a workspace administrator.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 pt-2">
          <p className="text-sm text-ink-2 text-center leading-relaxed">
            This invitation to join <strong className="text-ink">{invitation.workspaceName}</strong> is no longer active. If you believe this is an error, please contact your team administrator.
          </p>
          <div className="flex justify-center pt-2">
            <ButtonLink href="/login" variant="outline" size="sm">
              Go to Sign In
            </ButtonLink>
          </div>
        </CardContent>
      </Card>
    );
  }

  // 4. Already Accepted State
  if (invitation.status === "accepted") {
    const isCurrentUserMatch =
      currentUser && currentUser.email.toLowerCase() === invitation.email.toLowerCase();

    return (
      <Card className="shadow-lift">
        <CardHeader className="text-center pb-2">
          <div className="w-12 h-12 rounded-full bg-success-soft text-success flex items-center justify-center mx-auto mb-3">
            <CheckCircle2 aria-hidden="true" className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-ink">
            Invitation Already Accepted
          </h1>
          <CardDescription>
            This invitation has already been used to join {invitation.workspaceName}.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 pt-2">
          <p className="text-sm text-ink-2 text-center leading-relaxed">
            {isCurrentUserMatch
              ? `You are already a member of ${invitation.workspaceName}. You can access your workspace from the dashboard.`
              : "This invitation has already been accepted. If you already have an account with access, please log in."}
          </p>
          <div className="flex justify-center pt-2">
            <ButtonLink
              href={currentUser ? "/dashboard" : "/login"}
              variant="primary"
              size="sm"
             
            >
              <ArrowRight aria-hidden="true" className="w-3.5 h-3.5" />
              {currentUser ? "Go to Dashboard" : "Sign In"}
            </ButtonLink>
          </div>
        </CardContent>
      </Card>
    );
  }

  // 5. Active Pending State
  const isEmailMatch =
    currentUser && currentUser.email.toLowerCase() === invitation.email.toLowerCase();

  const handleAccept = () => {
    setActionError(null);
    runAction(async () => {
      const res = await acceptInvitationAction(token);
      if (res.success) {
        setActionSuccess(res.message || `Welcome to ${invitation.workspaceName}!`);
        setTimeout(() => {
          router.push("/dashboard");
          router.refresh();
        }, 1200);
      } else {
        setActionError(res.message || "Failed to accept invitation.");
      }
    });
  };

  const handleSwitchAccount = async () => {
    setIsLoggingOut(true);
    const loginTarget = `/login?email=${encodeURIComponent(invitation.email)}&next=${encodeURIComponent(
      `/invite/${token}`
    )}`;
    await logoutAction(loginTarget);
  };

  return (
    <Card className="overflow-hidden shadow-lift">
      <CardHeader className="border-b border-divider bg-surface-2/40 pb-5">
        <p className="text-sm font-semibold text-brand-ink">Workspace Invitation</p>
        <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
          Join {invitation.workspaceName}
        </h1>
        <CardDescription>
          <strong className="text-ink font-semibold">{invitation.inviterName}</strong> invited you to collaborate in their ScopeGuard agency workspace.
        </CardDescription>
      </CardHeader>

      <CardContent className="p-6 space-y-6">
        {/* Error / Success Notifications */}
        {actionError && (
          <div
            role="alert"
            className="p-3.5 rounded-xl bg-danger-soft border border-danger/25 text-danger-ink text-sm flex items-start gap-2.5"
          >
            <AlertCircle aria-hidden="true" className="w-4 h-4 text-danger shrink-0 mt-0.5" />
            <span className="leading-relaxed font-medium">{actionError}</span>
          </div>
        )}

        {actionSuccess && (
          <div
            role="status"
            className="p-3.5 rounded-xl bg-success-soft border border-success/25 text-success-ink text-sm flex items-start gap-2.5"
          >
            <CheckCircle2 aria-hidden="true" className="w-4 h-4 text-success shrink-0 mt-0.5" />
            <span className="leading-relaxed font-medium">{actionSuccess}</span>
          </div>
        )}

        {/* Invitation Metadata Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-surface-2/60 border border-line text-sm">
          <div className="flex items-start gap-2.5">
            <Building aria-hidden="true" className="w-4 h-4 text-ink-3 mt-0.5 shrink-0" />
            <div>
              <span className="text-xs font-medium text-ink-3 block">
                Workspace
              </span>
              <span className="break-words font-semibold text-ink">{invitation.workspaceName}</span>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            {invitation.role === "manager" ? (
              <Shield aria-hidden="true" className="w-4 h-4 text-brand mt-0.5 shrink-0" />
            ) : (
              <UserCheck aria-hidden="true" className="w-4 h-4 text-success mt-0.5 shrink-0" />
            )}
            <div>
              <span className="text-xs font-medium text-ink-3 block">
                Assigned Role
              </span>
              <span className="font-semibold text-ink capitalize">
                {invitation.role}
              </span>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Mail aria-hidden="true" className="w-4 h-4 text-ink-3 mt-0.5 shrink-0" />
            <div className="min-w-0">
              <span className="text-xs font-medium text-ink-3 block">
                Invited Email
              </span>
              <span className="font-mono text-ink truncate block">
                {invitation.invitedEmailMasked}
              </span>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Calendar aria-hidden="true" className="w-4 h-4 text-ink-3 mt-0.5 shrink-0" />
            <div>
              <span className="text-xs font-medium text-ink-3 block">
                Expires
              </span>
              <span className="text-ink-2" suppressHydrationWarning>
                {new Date(invitation.expiresAt).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
            </div>
          </div>
        </div>

        {/* Role Privileges Description */}
        <div className="p-3.5 rounded-xl bg-brand-soft/60 border border-brand/25 text-sm text-brand-ink space-y-1">
          <p className="font-semibold">
            {invitation.role === "manager"
              ? "Manager Permissions:"
              : "Member Permissions:"}
          </p>
          <p className="leading-relaxed">
            {invitation.role === "manager"
              ? "You will have operational access to create and manage client projects, draft and approve change requests, and invite team members."
              : "You will have contributor access to view assigned projects, collaborate on deliverable scopes, and submit draft change requests."}
          </p>
        </div>

        {/* Section 5A: Unauthenticated user */}
        {!currentUser && (
          <div className="space-y-4 pt-2 border-t border-divider">
            <div className="p-3.5 rounded-xl bg-surface-2/60 border border-line text-sm text-ink-2">
              <p className="font-medium text-ink mb-1">
                An account with the invited email is required to join.
              </p>
              <p>
                If you already have a ScopeGuard account, sign in. If you are new to ScopeGuard, create an account using your invited email.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3">
              <ButtonLink
                href={`/signup?email=${encodeURIComponent(invitation.email)}&next=${encodeURIComponent(
                  `/invite/${token}`
                )}`}
                variant="primary"
                size="lg"
                className="w-full sm:flex-1"
              >
                <UserPlus aria-hidden="true" className="w-4 h-4" />
                Create Account to Join
              </ButtonLink>
              <ButtonLink
                href={`/login?email=${encodeURIComponent(invitation.email)}&next=${encodeURIComponent(
                  `/invite/${token}`
                )}`}
                variant="outline"
                size="lg"
                className="w-full sm:flex-1"
              >
                <LogIn aria-hidden="true" className="w-4 h-4" />
                Sign In to Join
              </ButtonLink>
            </div>
          </div>
        )}

        {/* Section 5B: Authenticated with MATCHING email */}
        {currentUser && isEmailMatch && (
          <div className="space-y-4 pt-2 border-t border-divider">
            <div className="p-3.5 rounded-xl bg-success-soft border border-success/25 text-xs text-success-ink flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 aria-hidden="true" className="w-4 h-4 text-success shrink-0" />
                <div>
                  <span className="font-semibold block">Signed in as verified recipient</span>
                  <span className="font-mono text-xs text-success-ink">{currentUser.email}</span>
                </div>
              </div>
              <Badge variant="success">
                Verified Match
              </Badge>
            </div>

            <Button
              type="button"
              variant="primary"
              size="lg"
              onClick={handleAccept}
              isLoading={isPending}
              disabled={isPending || !!actionSuccess}
              className="w-full whitespace-normal text-center"
            >
              <ArrowRight aria-hidden="true" className="w-4 h-4" />
              {isPending
                ? "Joining Workspace…"
                : actionSuccess
                ? "Joined! Redirecting…"
                : `Accept Invitation & Join ${invitation.workspaceName}`}
            </Button>
          </div>
        )}

        {/* Section 5C: Authenticated with MISMATCHED email */}
        {currentUser && !isEmailMatch && (
          <div className="space-y-4 pt-2 border-t border-divider">
            <div className="p-4 rounded-xl bg-warning-soft border border-warning/25 text-sm text-warning-ink space-y-2">
              <div className="flex items-start gap-2">
                <AlertCircle aria-hidden="true" className="w-4 h-4 text-warning-ink shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold text-warning-ink">Email Account Mismatch</p>
                  <p className="text-warning-ink leading-relaxed">
                    You are currently signed in as <strong className="font-mono text-warning-ink">{currentUser.email}</strong>,
                    but this invitation was issued exclusively for{" "}
                    <strong className="font-mono text-warning-ink">{invitation.invitedEmailMasked}</strong>.
                  </p>
                  <p className="text-warning-ink leading-relaxed">
                    To accept this invitation and join {invitation.workspaceName}, please sign out and sign in with the invited email address.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3">
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={handleSwitchAccount}
                isLoading={isLoggingOut}
                disabled={isLoggingOut}
                className="w-full sm:flex-1"
              >
                <LogOut aria-hidden="true" className="w-4 h-4 text-ink-2" />
                Sign Out & Switch Account
              </Button>
              <ButtonLink
                href="/dashboard"
                variant="ghost"
                size="lg"
                className="w-full sm:flex-1"
              >
                Continue to My Dashboard
              </ButtonLink>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
