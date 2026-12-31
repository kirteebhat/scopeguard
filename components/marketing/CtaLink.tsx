import React from "react";
import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * The page's primary call to action. The arrow sits in its own compartment and is replaced by a
 * second one on hover or focus while a fill wipes across (see `.cta` in globals.css).
 */
export function CtaLink({
  href,
  children,
  className,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Link href={href} className={cn("cta", className)}>
      <span className="cta-label">{children}</span>
      <span aria-hidden="true" className="cta-arrow">
        <ArrowRight className="h-4 w-4" />
        <ArrowRight className="h-4 w-4" />
      </span>
    </Link>
  );
}

/** The secondary action: a jump further down the page, framed by corner marks. */
export function QuietLink({
  href,
  children,
  className,
}: {
  href: `#${string}`;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <a href={href} className={cn("cta-quiet", className)}>
      {children}
      <ArrowDown aria-hidden="true" className="h-4 w-4 shrink-0" />
    </a>
  );
}
