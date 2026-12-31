import React from "react";
import { Spinner } from "@/components/ui/Spinner";

export default function OnboardingLoading() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-canvas">
      <div className="flex flex-col items-center gap-3" role="status">
        <Spinner size="lg" />
        <p className="text-sm font-medium text-ink-2">Loading workspace setup…</p>
      </div>
    </div>
  );
}

