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
    <nav className="flex space-x-1 border-b border-line pb-px" aria-label="Settings Tabs">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors",
              item.isActive
                ? "border-brand text-brand font-semibold"
                : "border-transparent text-ink-2 hover:text-ink hover:border-line-strong/70"
            )}
            aria-current={item.isActive ? "page" : undefined}
          >
            <Icon className="w-4 h-4" />
            <span>{item.name}</span>
          </Link>
        );
      })}
    </nav>
  );
}

