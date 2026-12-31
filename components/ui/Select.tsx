import React, { forwardRef } from "react";
import { cn } from "@/lib/utils";
import { ChevronDown } from "lucide-react";

export interface SelectOption {
  label: string;
  value: string;
  disabled?: boolean;
}

export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  hasError?: boolean;
  options?: SelectOption[];
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, hasError = false, disabled, options, children, ...props }, ref) => {
    return (
      <div className="relative w-full">
        <select
          ref={ref}
          disabled={disabled}
          className={cn(
            "w-full min-h-11 appearance-none pr-9 rounded-xl border bg-surface px-3.5 py-2 text-sm text-ink transition-[border-color,box-shadow,background-color] duration-150",
            "focus:outline-none focus-visible:outline-none focus:ring-4",
            hasError
              ? "border-danger focus:border-danger focus:ring-danger/20"
              : "border-line-strong/70 hover:border-line-strong focus:border-brand focus:ring-brand/20",
            disabled && "bg-surface-2/60 text-ink-3 cursor-not-allowed hover:border-line-strong/70",
            className
          )}
          aria-invalid={hasError ? "true" : undefined}
          {...props}
        >
          {options
            ? options.map((opt) => (
                <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                  {opt.label}
                </option>
              ))
            : children}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-ink-2">
          <ChevronDown aria-hidden="true" className="w-4 h-4" />
        </div>
      </div>
    );
  }
);

Select.displayName = "Select";

