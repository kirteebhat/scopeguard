import React, { forwardRef } from "react";
import { cn } from "@/lib/utils";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, hasError = false, disabled, rows = 3, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        rows={rows}
        disabled={disabled}
        className={cn(
          "w-full rounded-xl border bg-surface px-3.5 py-2.5 leading-relaxed text-sm text-ink transition-[border-color,box-shadow,background-color] duration-150",
          "focus:outline-none focus-visible:outline-none focus:ring-4",
          hasError
            ? "border-danger focus:border-danger focus:ring-danger/20"
            : "border-line-strong/70 hover:border-line-strong focus:border-brand focus:ring-brand/20",
          disabled && "bg-surface-2/60 text-ink-3 cursor-not-allowed hover:border-line-strong/70",
          className
        )}
        aria-invalid={hasError ? "true" : undefined}
        {...props}
      />
    );
  }
);

Textarea.displayName = "Textarea";

