import React from "react";
import { cn } from "@/lib/utils";

/** Initials from the signed-in email address; decorative, the address is shown in text nearby. */
export function Avatar({ email, className }: { email: string; className?: string }) {
  const initials = email
    .split("@")[0]
    .split(/[._+-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("");

  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-deep font-display text-xs font-bold text-on-deep",
        className
      )}
    >
      {initials || "?"}
    </span>
  );
}
