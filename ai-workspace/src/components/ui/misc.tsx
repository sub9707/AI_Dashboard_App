import type { ReactNode } from "react";
import { Inbox, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

/** 페이지 최상단 제목 영역 */
export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-page font-semibold text-heading">{title}</h1>
        {description && <p className="mt-1 text-body text-secondary">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}

/** 페이지 내부 섹션 제목 */
export function SectionHeader({ title, actions }: { title: string; actions?: ReactNode }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-4">
      <h2 className="text-section font-semibold text-heading">{title}</h2>
      {actions}
    </div>
  );
}

/** 데이터가 없을 때 */
export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
  className,
}: {
  icon?: LucideIcon;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-2 rounded-md border border-dashed border-border-strong px-6 py-14 text-center",
        className,
      )}
    >
      <Icon className="size-5 text-muted" strokeWidth={1.8} />
      <p className="text-card font-semibold text-heading">{title}</p>
      {description && <div className="max-w-md text-small text-secondary">{description}</div>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

/** 통계 수치 하나. 여러 개는 StatGroup으로 묶어 카드 남발을 피한다 */
export function Stat({ label, value, sub }: { label: string; value: ReactNode; sub?: ReactNode }) {
  return (
    <div className="flex flex-col gap-1 px-4 py-3">
      <span className="text-caption text-secondary">{label}</span>
      <span className="text-section font-semibold text-heading tabular-nums">{value}</span>
      {sub && <span className="text-caption text-muted tabular-nums">{sub}</span>}
    </div>
  );
}

export function StatGroup({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "grid grid-cols-2 divide-border rounded-md border border-border bg-surface md:grid-cols-4 md:divide-x",
        "[&>*:nth-child(n+3)]:border-t [&>*:nth-child(n+3)]:border-border md:[&>*:nth-child(n+3)]:border-t-0",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function Separator({ className }: { className?: string }) {
  return <hr className={cn("border-0 border-t border-border", className)} />;
}

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex h-5 items-center rounded-sm border border-border bg-surface-secondary px-1.5 font-mono text-caption text-secondary">
      {children}
    </kbd>
  );
}
