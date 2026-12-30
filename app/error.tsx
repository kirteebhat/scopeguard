"use client";

import React, { useEffect } from "react";
import { AlertTriangle, ArrowLeft, RefreshCw } from "lucide-react";
import { StatusPage } from "@/components/layout/StatusPage";
import { Button } from "@/components/ui/Button";
import { ButtonLink } from "@/components/ui/ButtonLink";

export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log unexpected runtime errors
    console.error("Root application error caught:", error);
  }, [error]);

  return (
    <StatusPage
      icon={AlertTriangle}
      tone="danger"
      title="Unexpected Application Error"
      actions={
        <>
          <Button onClick={reset} leftIcon={<RefreshCw className="h-4 w-4" aria-hidden="true" />}>
            Try Again
          </Button>
          <ButtonLink
            href="/dashboard"
            variant="outline"
            leftIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
          >
            Back to Dashboard
          </ButtonLink>
        </>
      }
    >
      <p role="alert">
        {error.message ||
          "An unexpected error occurred. Please try again or return to the main dashboard."}
      </p>
    </StatusPage>
  );
}
