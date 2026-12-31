import React from "react";
import { cn } from "@/lib/utils";

export interface PageTransitionProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Short entrance on each route change. CSS only, so the server and client markup match
 * whether or not reduced motion is requested (the global reset collapses the duration).
 */
export function PageTransition({ children, className }: PageTransitionProps) {
  return <div className={cn("enter", className || "w-full flex-1")}>{children}</div>;
}
