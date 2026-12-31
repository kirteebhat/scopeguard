import React from "react";
import Link from "next/link";
import { Shield } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * The ScopeGuard mark: a shield in a square. It is drawn in the text colour on the page colour,
 * so it inverts with the theme and stays visible on any surface.
 */
export function LogoMark({ size = "md" }: { size?: "sm" | "md" }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center rounded-lg bg-ink text-canvas",
        size === "sm" ? "h-8 w-8" : "h-9 w-9"
      )}
    >
      <Shield className={size === "sm" ? "h-4 w-4" : "h-[18px] w-[18px]"} aria-hidden="true" />
    </span>
  );
}

/** ScopeGuard mark and wordmark. Pass href={null} where the visitor must not navigate away. */
export function Brand({
  href = "/",
  className,
}: {
  href?: string | null;
  className?: string;
}) {
  const content = (
    <>
      <LogoMark />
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
