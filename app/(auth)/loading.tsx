import React from "react";
import { Skeleton } from "@/components/ui/Skeleton";

export default function AuthLoading() {
  return (
    <div className="space-y-4" role="status" aria-label="Loading">
      <Skeleton className="h-7 w-3/4" />
      <Skeleton className="h-4 w-full" />
      <div className="space-y-2 pt-3">
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-11 w-full rounded-lg" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-11 w-full rounded-lg" />
      </div>
      <Skeleton className="mt-6 h-11 w-full rounded-lg" />
    </div>
  );
}
