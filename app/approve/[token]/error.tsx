"use client";

import React, { useEffect } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { StatusPage } from "@/components/layout/StatusPage";
import { Button } from "@/components/ui/Button";

export default function ClientApprovalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Client approval portal error caught:", error);
  }, [error]);

  return (
    <StatusPage
      icon={AlertTriangle}
      tone="danger"
      title="Proposal Unavailable"
      brandHref={null}
      actions={
        <Button onClick={reset} leftIcon={<RefreshCw className="h-4 w-4" aria-hidden="true" />}>
          Try Again
        </Button>
      }
    >
      <p role="alert">
        {error.message ||
          "Unable to load this scope change proposal. The link may have expired or been updated by your agency."}
      </p>
    </StatusPage>
  );
}
