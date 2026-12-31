import React from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { PublicShell } from "./PublicShell";

const TONES = {
  neutral: "bg-surface-2 text-ink-2",
  danger: "bg-danger-soft text-danger-ink",
};

/** Full-page message for missing pages, refused access and unexpected errors. */
export function StatusPage({
  icon: Icon,
  tone = "neutral",
  title,
  children,
  actions,
  brandHref,
}: {
  icon: LucideIcon;
  tone?: keyof typeof TONES;
  title: string;
  children: React.ReactNode;
  actions: React.ReactNode;
  brandHref?: string | null;
}) {
  return (
    <PublicShell brandHref={brandHref} className="text-center">
      <div
        className={cn(
          "mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full",
          TONES[tone]
        )}
      >
        <Icon className="h-8 w-8" aria-hidden="true" />
      </div>
      <h1 className="headline text-3xl text-ink sm:text-5xl">{title}</h1>
      <div className="mt-4 break-words text-base text-ink-2">{children}</div>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">{actions}</div>
    </PublicShell>
  );
}
