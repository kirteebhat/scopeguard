import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { buttonLabelClasses, type ButtonSize, type ButtonVariant } from "./Button";

const variantStyles: Record<ButtonVariant, string> = {
  primary: "bg-brand text-on-brand hover:bg-brand-hover hover:shadow-lift",
  accent: "bg-brand text-on-brand hover:bg-brand-hover hover:shadow-lift",
  secondary: "bg-surface-2 text-ink hover:bg-line",
  outline: "border border-line bg-surface text-ink hover:border-line-strong hover:bg-surface-2",
  ghost: "text-ink-2 hover:bg-surface-2 hover:text-ink",
  danger: "bg-danger-solid text-on-danger shadow-card hover:bg-danger-solid/90",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "min-h-9 px-3.5 py-1.5 text-xs gap-1.5",
  md: "min-h-10 px-5 py-2 text-sm gap-2",
  lg: "min-h-12 px-7 py-2.5 text-base gap-2.5",
};

export interface ButtonLinkProps extends React.ComponentProps<typeof Link> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

/** Button styling for elements that navigate, so links never wrap a <button>. */
export function buttonLinkClasses(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  className?: string
) {
  return cn(
    "inline-flex items-center justify-center rounded-md font-medium whitespace-nowrap transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-out active:scale-[0.98] select-none touch-manipulation",
    variantStyles[variant],
    sizeStyles[size],
    className
  );
}

/** A navigation link that looks like a button. */
export function ButtonLink({
  className,
  variant,
  size,
  leftIcon,
  rightIcon,
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <Link className={buttonLinkClasses(variant, size, className)} {...props}>
      {leftIcon}
      <span className={buttonLabelClasses}>{children}</span>
      {rightIcon}
    </Link>
  );
}
