"use client";

import React, { useEffect } from "react";
import { ErrorState } from "@/components/ui/ErrorState";
import { ArrowLeft } from "lucide-react";
import { ButtonLink } from "@/components/ui/ButtonLink";

export default function AuthError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Auth flow error caught:", error);
  }, [error]);

  return (
    <div className="space-y-5 text-center">
      <ErrorState
        title="Authentication Error"
        message={
          error.message ||
          "Unable to complete the authentication process. Please try again or return to sign in."
        }
        onRetry={reset}
        retryLabel="Try Again"
        className="border-0 bg-transparent p-0 shadow-none"
      />
      <ButtonLink href="/login" variant="ghost" size="sm" leftIcon={<ArrowLeft aria-hidden="true" className="h-4 w-4" />}>
        Back to Sign In
      </ButtonLink>
    </div>
  );
}
