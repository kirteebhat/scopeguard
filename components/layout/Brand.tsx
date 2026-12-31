import React from "react";
import Link from "next/link";
import { Shield } from "lucide-react";
import { cn } from "@/lib/utils";

/** ScopeGuard mark and wordmark. Pass href={null} where the visitor must not navigate away. */
export function Brand({
  href = "/",
  className,
  onDeep = false,
}: {
  href?: string | null;
  className?: string;
  /** Inverted mark for use on a black panel. */
  onDeep?: boolean;
}) {
  const content = (
    <>
      <span
        className={cn(
          "flex h-9 w-9 items-center justify-center rounded-full",
          onDeep ? "bg-on-deep text-deep" : "bg-ink text-canvas"
        )}
      >
        <Shield className="h-[18px] w-[18px]" aria-hidden="true" />
      </span>
      <span className="text-xl font-bold tracking-tight" translate="no">
        ScopeGuard
      </span>
    </>
  );
  const classes = cn("inline-flex items-center gap-2.5 rounded-lg p-1", className);

  if (href === null) return <span className={classes}>{content}</span>;
  return (
    <Link
      href={href}
      className={cn(classes, "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand")}
    >
      {content}
    </Link>
  );
}
