import React from "react";
import { Skeleton } from "@/components/ui/Skeleton";

export default function DashboardLoading() {
  return (
    <div className="space-y-7" role="status" aria-label="Loading dashboard">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2.5">
          <Skeleton className="h-10 w-52 rounded-lg" />
          <Skeleton className="h-4 w-full max-w-96" />
        </div>
        <div className="flex gap-2.5">
          <Skeleton className="h-10 w-44 rounded-lg" />
          <Skeleton className="h-10 w-32 rounded-lg" />
        </div>
      </div>

      <div className="panel grid grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="space-y-3 p-5 sm:p-6">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-11 w-16" />
            <Skeleton className="h-3 w-32" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="panel divide-y divide-divider xl:col-span-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="space-y-3 p-5 sm:px-6">
              <Skeleton className="h-5 w-56" />
              <Skeleton className="h-2 w-full rounded-full" />
              <Skeleton className="h-4 w-72 max-w-full" />
            </div>
          ))}
        </div>
        <div className="space-y-5">
          <Skeleton className="h-48 rounded-2xl" />
          <div className="panel space-y-4 p-5">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex gap-3">
                <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
                <div className="w-full space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-3 w-24" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
