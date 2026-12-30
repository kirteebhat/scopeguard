"use client";

import React, { useEffect } from "react";
import { AlertTriangle, ArrowLeft, RefreshCw } from "lucide-react";
import { StatusPage } from "@/components/layout/StatusPage";
import { Button } from "@/components/ui/Button";
import { ButtonLink } from "@/components/ui/ButtonLink";

export default function OnboardingError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Onboarding error caught:", error);
  }, [error]);

  return (
    <StatusPage
      icon={AlertTriangle}
      tone="danger"
      title="Onboarding Setup Error"
      actions={
        <>
          <Button onClick={reset} leftIcon={<RefreshCw className="h-4 w-4" aria-hidden="true" />}>
            Try Again
          </Button>
          <ButtonLink
            href="/login"
            variant="outline"
            leftIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
          >
            Sign In Again
          </ButtonLink>
        </>
      }
    >
      <p role="alert">
        {error.message || "An error occurred while setting up your agency workspace. Please try again."}
      </p>
    </StatusPage>
  );
}
