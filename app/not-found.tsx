import React from "react";
import { Metadata } from "next";
import { FileQuestion, ArrowLeft } from "lucide-react";
import { StatusPage } from "@/components/layout/StatusPage";
import { ButtonLink } from "@/components/ui/ButtonLink";

export const metadata: Metadata = {
  title: "Page Not Found - ScopeGuard",
  description: "The requested page could not be found.",
};

export default function NotFound() {
  return (
    <StatusPage
      icon={FileQuestion}
      title="404 — Page Not Found"
      actions={
        <ButtonLink href="/dashboard" leftIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}>
          Back to Dashboard
        </ButtonLink>
      }
    >
      The page you are looking for does not exist or has been moved. Check the address, or go back to
      your dashboard.
    </StatusPage>
  );
}
