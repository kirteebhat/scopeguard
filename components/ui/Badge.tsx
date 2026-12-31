import React from "react";
import { cn } from "@/lib/utils";
import {
  FileEdit,
  Clock,
  CheckCircle2,
  XCircle,
  Ban,
  Info,
  AlertTriangle,
} from "lucide-react";

export type BadgeVariant =
  | "draft"
  | "pending"
  | "approved"
  | "rejected"
  | "withdrawn"
  | "default"
  | "info"
  | "success"
  | "warning"
  | "error";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  showIcon?: boolean;
}

export function Badge({
  children,
  variant = "default",
  showIcon = true,
  className,
  ...props
}: BadgeProps) {
  const variantStyles: Record<BadgeVariant, string> = {
    // Each status differs by hue and icon; draft and withdrawn also by border treatment.
    draft: "bg-transparent text-ink-2 border-dashed border-line-strong",
    pending: "bg-warning-soft text-warning-ink border-warning/30",
    approved: "bg-success-soft text-success-ink border-success/30",
    rejected: "bg-danger-soft text-danger-ink border-danger/30",
    withdrawn: "bg-surface-2 text-ink-2 border-transparent",
    default: "bg-surface-2 text-ink border-line",
    info: "bg-brand-soft text-brand-ink border-brand/25",
    success: "bg-success-soft text-success-ink border-success/30",
    warning: "bg-warning-soft text-warning-ink border-warning/30",
    error: "bg-danger-soft text-danger-ink border-danger/30",
  };

  const renderIcon = () => {
    const iconClass = "w-3.5 h-3.5 flex-shrink-0";
    switch (variant) {
      case "draft":
        return <FileEdit aria-hidden="true" className={iconClass} />;
      case "pending":
        return <Clock aria-hidden="true" className={iconClass} />;
      case "approved":
      case "success":
        return <CheckCircle2 aria-hidden="true" className={iconClass} />;
      case "rejected":
      case "error":
        return <XCircle aria-hidden="true" className={iconClass} />;
      case "withdrawn":
        return <Ban aria-hidden="true" className={iconClass} />;
      case "warning":
        return <AlertTriangle aria-hidden="true" className={iconClass} />;
      case "info":
        return <Info aria-hidden="true" className={iconClass} />;
      default:
        return null;
    }
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap select-none",
        variantStyles[variant],
        className
      )}
      {...props}
    >
      {showIcon && <span aria-hidden="true" className="contents">{renderIcon()}</span>}
      <span>{children}</span>
    </span>
  );
}

