import React, { forwardRef } from "react";
import { cn } from "@/lib/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
  prefixElement?: React.ReactNode;
  suffixElement?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      hasError = false,
      prefixElement,
      suffixElement,
      disabled,
      ...props
    },
    ref
  ) => {
    return (
      <div className="relative flex items-center w-full">
        {prefixElement && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-ink-2 text-sm">
            {prefixElement}
          </div>
        )}
        <input
          ref={ref}
          disabled={disabled}
          className={cn(
            "w-full min-h-11 rounded-xl border bg-surface px-3.5 py-2 text-sm text-ink transition-[border-color,box-shadow,background-color] duration-150",
            "focus:outline-none focus-visible:outline-none focus:ring-4",
            hasError
              ? "border-danger focus:border-danger focus:ring-danger/20"
              : "border-line-strong/70 hover:border-line-strong focus:border-brand focus:ring-brand/20",
            disabled && "bg-surface-2/60 text-ink-3 cursor-not-allowed hover:border-line-strong/70",
            Boolean(prefixElement) && "pl-9",
            Boolean(suffixElement) && "pr-9",
            className
          )}
          aria-invalid={hasError ? "true" : undefined}
          {...props}
        />
        {suffixElement && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none [&>button]:pointer-events-auto [&>a]:pointer-events-auto text-ink-2 text-sm">
            {suffixElement}
          </div>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
