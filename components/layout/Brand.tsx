import React from "react";
import Link from "next/link";
import { Shield } from "lucide-react";
import { cn } from "@/lib/utils";

/** ScopeGuard mark and wordmark. Pass href={null} where the visitor must not navigate away. */
export function Brand({ href = "/", className }: { href?: string | null; className?: string }) {
  const content = (
    <>
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-on-brand">
        <Shield className="h-6 w-6" aria-hidden="true" />
      </span>
      <span className="font-display text-2xl font-extrabold tracking-tight" translate="no">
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
