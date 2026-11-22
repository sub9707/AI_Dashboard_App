import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/cn";

export function Spinner({ className }: { className?: string }) {
  return <LoaderCircle aria-label="로딩 중" className={cn("size-4 animate-spin text-secondary", className)} />;
}

/** 콘텐츠 자리 표시용 */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-sm bg-border", className)} />;
}
