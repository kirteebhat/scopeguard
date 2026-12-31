import React from "react";
import { cn } from "@/lib/utils";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverLift?: boolean;
}

export function Card({ className, hoverLift = false, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "panel text-ink",
        hoverLift &&
          "transition-[transform,box-shadow,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-lift hover:border-line-strong/70",
        className
      )}
      {...props}
    />
  );
}

export function CardHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  // cn() only joins class names, so a caller's flex-row could not override a built-in flex-col.
  const isRow = /(^|\s)flex-row(\s|$)/.test(className ?? "");
  return (
    <div
      className={cn(
        "flex p-5 pb-4 sm:px-6 border-b border-divider",
        !isRow && "flex-col space-y-1.5",
        className
      )}
      {...props}
    />
  );
}

export function CardTitle({
  as: Heading = "h3",
  className,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement> & {
  /** Use "h2" where the card sits directly under the page title. */
  as?: "h2" | "h3";
}) {
  return (
    <Heading
      className={cn("headline text-base text-ink", className)}
      {...props}
    />
  );
}

export function CardDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn("text-sm text-ink-2 leading-relaxed", className)}
      {...props}
    />
  );
}

export function CardContent({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-5 sm:p-6", className)} {...props} />;
}

export function CardFooter({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("flex flex-wrap items-center justify-between gap-3 p-5 sm:px-6 pt-4 border-t border-divider", className)}
      {...props}
    />
  );
}
