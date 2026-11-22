"use client";

import { useId, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export type TabItem = { value: string; label: ReactNode; count?: number };

/**
 * Controlled 탭 (밑줄형). 내용 렌더링은 부모가 value로 분기.
 * 좌우 화살표 키 이동 지원 (WAI-ARIA tabs 패턴)
 */
export function Tabs({
  items,
  value,
  onValueChange,
  className,
}: {
  items: TabItem[];
  value: string;
  onValueChange: (v: string) => void;
  className?: string;
}) {
  const id = useId();

  function onKeyDown(e: KeyboardEvent) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const i = items.findIndex((t) => t.value === value);
    const next = (i + (e.key === "ArrowRight" ? 1 : -1) + items.length) % items.length;
    onValueChange(items[next].value);
    document.getElementById(`${id}-${items[next].value}`)?.focus();
  }

  return (
    <div role="tablist" onKeyDown={onKeyDown} className={cn("flex gap-4 border-b border-border", className)}>
      {items.map((t) => {
        const active = t.value === value;
        return (
          <button
            key={t.value}
            id={`${id}-${t.value}`}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onValueChange(t.value)}
            className={cn(
              "-mb-px inline-flex h-9 items-center gap-1.5 border-b-2 text-small font-medium transition-colors duration-150",
              active ? "border-accent text-heading" : "border-transparent text-secondary hover:text-primary",
            )}
          >
            {t.label}
            {t.count !== undefined && <span className="text-caption text-muted tabular-nums">{t.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

/** 작은 세그먼트 토글 (보기 전환, 기간 선택 등) */
export function Segmented({
  items,
  value,
  onValueChange,
}: {
  items: TabItem[];
  value: string;
  onValueChange: (v: string) => void;
}) {
  return (
    <div className="inline-flex w-fit rounded-sm border border-border bg-surface-secondary p-0.5">
      {items.map((t) => (
        <button
          key={t.value}
          type="button"
          aria-pressed={t.value === value}
          onClick={() => onValueChange(t.value)}
          className={cn(
            "h-7 rounded-[2px] px-2.5 text-small transition-colors duration-150",
            t.value === value ? "bg-surface text-heading shadow-[0_0_0_1px_var(--border)]" : "text-secondary hover:text-primary",
          )}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
