import React from "react";
import { Metadata } from "next";
import { ShieldAlert, ArrowLeft } from "lucide-react";
import { StatusPage } from "@/components/layout/StatusPage";
import { ButtonLink } from "@/components/ui/ButtonLink";

export const metadata: Metadata = {
  title: "Access Denied - ScopeGuard",
  description: "You do not have permissions to access this resource.",
};

export default function UnauthorizedPage() {
  return (
    <StatusPage
      icon={ShieldAlert}
      tone="danger"
      title="403 — Access Denied"
      actions={
        <ButtonLink href="/dashboard" leftIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}>
          Return to Dashboard
        </ButtonLink>
      }
    >
      Your current workspace role does not permit this action. If you believe this is an error, ask
      your workspace owner to update your permissions.
    </StatusPage>
  );
}
