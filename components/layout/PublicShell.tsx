import React from "react";
import { cn } from "@/lib/utils";
import { ThemeSwitcher } from "@/components/theme/ThemeSwitcher";
import { Brand } from "./Brand";

/** Frame for signed-out and account-setup pages: brand, theme switcher, centred content. */
export function PublicShell({
  brandHref,
  className,
  children,
}: {
  brandHref?: string | null;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <header className="flex items-center justify-between gap-3 px-4 py-4 sm:px-8">
        <Brand href={brandHref} />
        <ThemeSwitcher className="shrink-0" />
      </header>
      <main className="flex flex-1 items-center justify-center px-4 pb-16 pt-6">
        <div className={cn("enter w-full max-w-lg", className)}>{children}</div>
      </main>
    </div>
  );
}
