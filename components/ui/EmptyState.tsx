import React from "react";
import { cn } from "@/lib/utils";
import { FolderOpen } from "lucide-react";

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-dashed border-line-strong/70 bg-surface/60 px-6 py-12 sm:p-16 text-center",
        className
      )}
    >
      <div aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-soft text-brand-ink mb-5">
        {icon || <FolderOpen aria-hidden="true" className="w-6 h-6" />}
      </div>
      <h3 className="text-lg font-bold tracking-tight text-ink">{title}</h3>
      <p className="mt-2 max-w-sm text-sm text-ink-2 leading-relaxed">
        {description}
      </p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

