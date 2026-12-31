import React from "react";
import { Metadata } from "next";
import { getWorkspaceMembers } from "@/lib/data/members";
import { getWorkspaceContextOrRedirect } from "@/lib/data/auth-context";
import { listWorkspaceInvitations, WorkspaceInvitationItem } from "@/lib/data/invitations";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/Table";
import { Users } from "lucide-react";
import { SettingsNav } from "../SettingsNav";
import { MemberRoleSelector } from "./MemberRoleSelector";
import { InviteMemberCard } from "./InviteMemberCard";
import { PendingInvitationsList } from "./PendingInvitationsList";

export const metadata: Metadata = {
  title: "Team Members - ScopeGuard",
  description: "Manage team member roles and permissions in your workspace.",
};

export default async function TeamSettingsPage() {
  const context = await getWorkspaceContextOrRedirect();
  const { members } = await getWorkspaceMembers();
  const isOwner = context.role === "owner";
  const isManager = context.role === "manager";
  const canInvite = isOwner || isManager;

  let invitations: WorkspaceInvitationItem[] = [];
  if (canInvite) {
    try {
      invitations = await listWorkspaceInvitations();
    } catch {
      invitations = [];
    }
  }

  const currentUserId = context.user.id;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Workspace Settings"
        description="Configure your agency profile, team access, and subscription configuration."
      />

      <SettingsNav />

      {/* Team Members List */}
      <Card>
        <CardHeader>
          <CardTitle as="h2" className="text-sm font-semibold flex items-center justify-between text-ink">
            <span className="flex items-center gap-2">
              <Users aria-hidden="true" className="w-4 h-4 text-brand" />
              Team Members ({members.length})
            </span>
          </CardTitle>
          <CardDescription className="text-xs text-ink-2">
            {isOwner
              ? "As workspace owner, you can adjust member roles between Manager and Member."
              : "View active members and assigned operational roles within your agency workspace."}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {/* Desktop Table View (Hidden on mobile) */}
          <div className="hidden sm:block overflow-x-auto">
            <Table containerClassName="rounded-none border-0 shadow-none">
              <TableHeader>
                <TableRow>
                  <TableHead>Member</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Joined</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {members.map((member) => {
                  const isTargetOwner = member.role === "owner";
                  const isSelf = member.userId === currentUserId;

                  return (
                    <TableRow key={member.id}>
                      <TableCell className="font-medium text-ink">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-surface-2 border border-line text-ink-2 flex items-center justify-center text-xs font-semibold">
                            {(member.profile.fullName || member.profile.email)
                              .charAt(0)
                              .toUpperCase()}
                          </div>
                          <div>
                            <p className="text-xs font-medium text-ink">
                              {member.profile.fullName || "Team Member"}
                              {isSelf && (
                                <span className="ml-1.5 text-xs text-ink-2 bg-surface-2 px-1.5 py-0.5 rounded font-normal">
                                  You
                                </span>
                              )}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-xs text-ink-2 font-mono">
                        {member.profile.email}
                      </TableCell>
                      <TableCell>
                        <MemberRoleSelector
                          targetUserId={member.userId}
                          memberName={member.profile.fullName || member.profile.email}
                          currentRole={member.role}
                          isCurrentUserOwner={isOwner}
                          isTargetOwner={isTargetOwner}
                        />
                      </TableCell>
                      <TableCell className="text-xs text-ink-2">
                        {new Date(member.createdAt).toLocaleDateString(undefined, {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Card View (No horizontal overflow at 360px) */}
          <div className="block sm:hidden divide-y divide-divider">
            {members.map((member) => {
              const isTargetOwner = member.role === "owner";
              const isSelf = member.userId === currentUserId;

              return (
                <div key={member.id} className="p-4 space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-surface-2 border border-line text-ink-2 flex items-center justify-center text-xs font-semibold shrink-0">
                      {(member.profile.fullName || member.profile.email)
                        .charAt(0)
                        .toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-ink truncate">
                        {member.profile.fullName || "Team Member"}
                        {isSelf && (
                          <span className="ml-1.5 text-xs text-ink-2 bg-surface-2 px-1.5 py-0.5 rounded font-normal">
                            You
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-ink-2 font-mono truncate">
                        {member.profile.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-divider text-xs">
                    <div>
                      <span className="text-xs text-ink-3 block font-medium">Assigned Role</span>
                      <div className="mt-1">
                        <MemberRoleSelector
                          targetUserId={member.userId}
                          memberName={member.profile.fullName || member.profile.email}
                          currentRole={member.role}
                          isCurrentUserOwner={isOwner}
                          isTargetOwner={isTargetOwner}
                        />
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xs text-ink-3 block font-medium">Joined Workspace</span>
                      <span className="text-xs text-ink-2 mt-1 block">
                        {new Date(member.createdAt).toLocaleDateString(undefined, {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Invitations Section */}
      {canInvite ? (
        <>
          <InviteMemberCard
            currentUserRole={context.role}
            currentUserName={context.user.fullName || context.user.email}
            workspaceName={context.workspace.name}
          />
          <PendingInvitationsList
            initialInvitations={invitations}
            isOwnerOrManager={canInvite}
          />
        </>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle as="h2" className="text-sm font-semibold text-ink">
              Workspace Invitations
            </CardTitle>
            <CardDescription className="text-xs text-ink-2">
              Only workspace owners and managers can invite new members to this workspace.
            </CardDescription>
          </CardHeader>
        </Card>
      )}
    </div>
  );
}

