"use client";

import React, { useState } from "react";
import { updateMemberRoleAction } from "@/app/actions/members";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import type { MemberRole } from "@/lib/data/auth-context";
import type { ActionState } from "@/app/actions/auth";
import { usePendingAction } from "@/lib/use-pending-action";

interface MemberRoleSelectorProps {
  targetUserId: string;
  /** Names the role control for screen readers. */
  memberName: string;
  currentRole: MemberRole;
  isCurrentUserOwner: boolean;
  isTargetOwner: boolean;
}

export function MemberRoleSelector({
  targetUserId,
  memberName,
  currentRole,
  isCurrentUserOwner,
  isTargetOwner,
}: MemberRoleSelectorProps) {
  const [selectedRole, setSelectedRole] = useState<string>(currentRole);
  const [state, setState] = useState<ActionState | null>(null);
  const [isPending, runAction] = usePendingAction();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    runAction(async () => {
      setState(await updateMemberRoleAction(null, formData));
    });
  };

  if (isTargetOwner) {
    return (
      <div className="flex items-center gap-2">
        <Badge variant="info">Owner</Badge>
        <span className="text-xs text-ink-2 italic">Primary Administrator</span>
      </div>
    );
  }

  if (!isCurrentUserOwner) {
    return (
      <Badge variant={currentRole === "manager" ? "warning" : "default"}>
        {currentRole.charAt(0).toUpperCase() + currentRole.slice(1)}
      </Badge>
    );
  }

  const hasChanged = selectedRole !== currentRole;

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-2">
      <input type="hidden" name="targetUserId" value={targetUserId} />
      <div className="w-32">
        <Select
          name="role"
          aria-label={`Role for ${memberName}`}
          value={selectedRole}
          onChange={(e) => setSelectedRole(e.target.value)}
          disabled={isPending}
          className="py-1 px-2.5 text-xs h-8"
        >
          <option value="manager">Manager</option>
          <option value="member">Member</option>
        </Select>
      </div>

      {hasChanged && (
        <Button
          type="submit"
          variant="secondary"
          size="sm"
          className="h-8 text-xs px-2.5 whitespace-nowrap"
          isLoading={isPending}
        >
          Save
        </Button>
      )}

      {state?.message && !state.success && (
        <span className="text-xs text-danger font-medium">
          {state.message}
        </span>
      )}
    </form>
  );
}

