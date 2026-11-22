"use client";

import { useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { ChevronRight, Menu } from "lucide-react";
import { Button } from "@/components/ui";
import { ALL_NAV } from "@/lib/navigation";
import { SidebarContent, isActive } from "./sidebar";
import { ThemeToggle } from "./theme-toggle";

/**
 * Sidebar(240px) + Header(56px) + Main
 * 1024px 미만에서는 사이드바가 숨고 햄버거 버튼으로 오버레이 메뉴를 연다
 */
export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const current = ALL_NAV.find((n) => isActive(pathname, n.href));

  return (
    <div className="flex min-h-dvh">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-(--sidebar-width) border-r border-border bg-sidebar lg:block">
        <SidebarContent />
      </aside>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            aria-label="메뉴 닫기"
            className="absolute inset-0 bg-(--overlay)"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-(--sidebar-width) border-r border-border bg-sidebar">
            <SidebarContent onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col lg:pl-(--sidebar-width)">
        <header className="sticky top-0 z-20 flex h-(--header-height) shrink-0 items-center gap-2 border-b border-border bg-background px-4 lg:px-8">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="메뉴 열기"
            className="-ml-1.5 lg:hidden"
            onClick={() => setMobileOpen(true)}
          >
            <Menu />
          </Button>
          <nav aria-label="breadcrumb" className="flex min-w-0 items-center gap-1.5 text-small">
            <span className="text-secondary">Workspace</span>
            <ChevronRight className="size-3.5 text-muted" />
            <span className="truncate font-medium text-heading">{current?.label ?? "Page"}</span>
          </nav>
          <div className="ml-auto flex items-center gap-1">
            <ThemeToggle />
          </div>
        </header>

        <main className="flex-1 px-4 py-6 lg:px-8 lg:py-7">{children}</main>
      </div>
    </div>
  );
}
