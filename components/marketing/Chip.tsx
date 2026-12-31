import React from "react";
import { Asterisk } from "lucide-react";
import { cn } from "@/lib/utils";

/** The small "✳ LABEL" pill that names a section from the left column. */
export function Chip({
  children,
  className,
  onDeep = false,
}: {
  children: React.ReactNode;
  className?: string;
  /** White pill for use on a black panel. */
  onDeep?: boolean;
}) {
  // cn() only joins class names, so each tone is chosen here rather than overridden by a caller.
  return (
    <p
      className={cn(
        "inline-flex w-fit items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium uppercase",
        onDeep ? "bg-on-deep text-deep" : "bg-face text-ink",
        className
      )}
    >
      <Asterisk aria-hidden="true" className="h-3.5 w-3.5 opacity-60" />
      {children}
    </p>
  );
}
