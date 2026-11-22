import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

const TONES = {
  neutral: "bg-surface-secondary text-secondary border-border",
  accent: "bg-accent-light text-accent border-accent-border",
  success: "bg-success-bg text-success border-transparent",
  warning: "bg-warning-bg text-warning border-transparent",
  error: "bg-error-bg text-error border-transparent",
} as const;

export type BadgeTone = keyof typeof TONES;

export function Badge({
  tone = "neutral",
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement> & { tone?: BadgeTone }) {
  return (
    <span
      className={cn(
        "inline-flex h-5 items-center rounded-sm border px-1.5 text-caption font-medium whitespace-nowrap",
        TONES[tone],
        className,
      )}
      {...props}
    />
  );
}

/** 점 + 텍스트 상태 표시 (테이블 셀 등) */
export function StatusDot({ tone = "neutral", label }: { tone?: BadgeTone; label: string }) {
  const dot = {
    neutral: "bg-muted",
    accent: "bg-accent",
    success: "bg-success",
    warning: "bg-warning",
    error: "bg-error",
  }[tone];
  return (
    <span className="inline-flex items-center gap-1.5 text-small text-primary">
      <span className={cn("size-1.5 rounded-full", dot)} />
      {label}
    </span>
  );
}
