import React, { forwardRef } from "react";
import { cn } from "@/lib/utils";
import { Spinner } from "./Spinner";

export type ButtonVariant = "primary" | "accent" | "secondary" | "outline" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

/** Keeps icons passed as children on the same line as the text. */
export const buttonLabelClasses = "inline-flex items-center gap-[inherit]";

const baseStyles =
  "inline-flex items-center justify-center font-medium rounded-md whitespace-nowrap transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-out active:scale-[0.98] disabled:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:cursor-not-allowed disabled:opacity-55 select-none touch-manipulation";

const variantStyles: Record<ButtonVariant, string> = {
  // Black pill; turns white on a dark page. "accent" is the green call to action.
  primary: "bg-brand text-on-brand hover:bg-brand-hover hover:shadow-lift disabled:hover:shadow-none",
  accent: "bg-brand text-on-brand hover:bg-brand-hover hover:shadow-lift disabled:hover:shadow-none",
  secondary: "bg-surface-2 text-ink hover:bg-line",
  outline: "border border-line bg-surface text-ink hover:border-line-strong hover:bg-surface-2",
  ghost: "text-ink-2 hover:bg-surface-2 hover:text-ink",
  danger: "bg-danger-solid text-on-danger shadow-card hover:bg-danger-solid/90 focus-visible:ring-danger",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "min-h-9 px-3.5 py-1.5 text-xs gap-1.5",
  md: "min-h-10 px-5 py-2 text-sm gap-2",
  lg: "min-h-12 px-7 py-2.5 text-base gap-2.5",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      isLoading = false,
      disabled = false,
      leftIcon,
      rightIcon,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(baseStyles, variantStyles[variant], sizeStyles[size], className)}
        {...props}
      >
        {isLoading && <Spinner size={size === "lg" ? "md" : "sm"} className="text-current" />}
        {!isLoading && leftIcon}
        <span className={buttonLabelClasses}>{children}</span>
        {!isLoading && rightIcon}
      </button>
    );
  }
);

Button.displayName = "Button";
