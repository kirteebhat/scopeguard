"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Building, Users } from "lucide-react";

export function SettingsNav() {
  const pathname = usePathname();

  const navItems = [
    {
      name: "General",
      href: "/settings",
      icon: Building,
      isActive: pathname === "/settings",
    },
    {
      name: "Team Members",
      href: "/settings/team",
      icon: Users,
      isActive: pathname === "/settings/team",
    },
  ];

  return (
    <nav className="flex w-fit max-w-full gap-1 overflow-x-auto rounded-full bg-face p-1" aria-label="Settings Tabs">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex min-h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand",
              item.isActive ? "bg-ink text-canvas" : "text-ink-2 hover:text-ink"
            )}
            aria-current={item.isActive ? "page" : undefined}
          >
            <Icon aria-hidden="true" className="w-4 h-4" />
            <span>{item.name}</span>
          </Link>
        );
      })}
    </nav>
  );
}

