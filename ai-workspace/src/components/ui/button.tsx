import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import { Spinner } from "./spinner";

const VARIANTS = {
  primary: "bg-accent text-accent-foreground hover:bg-accent-hover border border-transparent",
  secondary: "bg-surface text-primary border border-border-strong hover:bg-surface-hover",
  ghost: "bg-transparent text-primary border border-transparent hover:bg-surface-hover",
  danger: "bg-surface text-error border border-border-strong hover:bg-error-bg",
} as const;

const SIZES = {
  sm: "h-8 px-2.5 gap-1.5",
  md: "h-9 px-3.5 gap-2",
  icon: "h-9 w-9 justify-center",
  "icon-sm": "h-8 w-8 justify-center",
} as const;

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof VARIANTS;
  size?: keyof typeof SIZES;
  loading?: boolean;
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "secondary", size = "md", loading, disabled, className, children, type = "button", ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={cn(
        "inline-flex shrink-0 items-center rounded-sm text-small font-medium whitespace-nowrap",
        "transition-colors duration-150 ease-in-out",
        "disabled:pointer-events-none disabled:opacity-50",
        "[&_svg]:size-4 [&_svg]:shrink-0",
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...props}
    >
      {loading && <Spinner />}
      {children}
    </button>
  );
});
