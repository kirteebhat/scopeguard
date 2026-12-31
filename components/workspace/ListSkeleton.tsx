import React from "react";
import { Skeleton } from "@/components/ui/Skeleton";

/** Matches the header, filters and rows of the workspace list pages. */
export function ListSkeleton({ label }: { label: string }) {
  return (
    <div className="space-y-5" role="status" aria-label={label}>
      <div className="space-y-2.5">
        <Skeleton className="h-10 w-60 max-w-full rounded-lg" />
        <Skeleton className="h-4 w-full max-w-96" />
      </div>
      <Skeleton className="h-10 w-full max-w-xl rounded-lg" />
      <div className="panel divide-y divide-divider">
        {[1, 2, 3, 4, 5].map((row) => (
          <div key={row} className="space-y-2.5 p-5">
            <Skeleton className="h-4 w-64 max-w-full" />
            <Skeleton className="h-3 w-40" />
          </div>
        ))}
      </div>
    </div>
  );
}
