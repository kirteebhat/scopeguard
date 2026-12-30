import React from "react";
import { cn } from "@/lib/utils";

export interface TableProps extends React.HTMLAttributes<HTMLTableElement> {
  containerClassName?: string;
}

export function Table({ className, containerClassName, ...props }: TableProps) {
  return (
    <div
      className={cn(
        "panel w-full overflow-x-auto",
        containerClassName
      )}
    >
      <table className={cn("w-full text-left text-sm text-ink", className)} {...props} />
    </div>
  );
}

export interface TableHeaderProps extends React.HTMLAttributes<HTMLTableSectionElement> {
  sticky?: boolean;
}

export function TableHeader({
  className,
  sticky = false,
  ...props
}: TableHeaderProps) {
  return (
    <thead
      className={cn(
        "bg-surface-2/50 border-b border-line text-xs font-semibold text-ink-2",
        sticky && "sticky top-0 z-10 bg-surface-2/40 backdrop-blur-xs shadow-2xs",
        className
      )}
      {...props}
    />
  );
}

export function TableBody({
  className,
  ...props
}: React.HTMLAttributes<HTMLTableSectionElement>) {
  return <tbody className={cn("divide-y divide-divider", className)} {...props} />;
}

export function TableRow({
  className,
  ...props
}: React.HTMLAttributes<HTMLTableRowElement>) {
  return (
    <tr
      className={cn(
        "transition-colors hover:bg-surface-2/60 focus-within:bg-surface-2/60",
        className
      )}
      {...props}
    />
  );
}

export interface TableHeadProps extends React.ThHTMLAttributes<HTMLTableCellElement> {
  numeric?: boolean;
}

export function TableHead({
  className,
  numeric = false,
  ...props
}: TableHeadProps) {
  return (
    <th
      className={cn(
        "px-4 py-3 text-xs font-semibold text-ink-2 first:pl-6 last:pr-6",
        numeric && "text-right tabular-nums",
        className
      )}
      {...props}
    />
  );
}

export interface TableCellProps extends React.TdHTMLAttributes<HTMLTableCellElement> {
  numeric?: boolean;
}

export function TableCell({
  className,
  numeric = false,
  ...props
}: TableCellProps) {
  return (
    <td
      className={cn(
        "px-4 py-4 align-middle text-ink-2 first:pl-6 last:pr-6",
        numeric && "text-right tabular-nums",
        className
      )}
      {...props}
    />
  );
}

