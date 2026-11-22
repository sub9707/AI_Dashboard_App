"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_MAIN, NAV_SYSTEM, type NavItem } from "@/lib/navigation";
import { cn } from "@/lib/cn";

export function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-(--header-height) shrink-0 items-center gap-2.5 border-b border-border px-4">
        <span className="grid size-6 place-items-center rounded-sm bg-heading text-caption font-semibold text-background">
          W
        </span>
        <span className="text-body font-semibold text-heading">AI WorkSpace</span>
      </div>

      <nav className="flex-1 overflow-y-auto px-2 py-3">
        <NavGroup items={NAV_MAIN} pathname={pathname} onNavigate={onNavigate} />
        <p className="mt-5 mb-1 px-2.5 text-caption text-muted">System</p>
        <NavGroup items={NAV_SYSTEM} pathname={pathname} onNavigate={onNavigate} />
      </nav>

      <div className="border-t border-border px-4 py-3 text-caption text-muted">
        Demo · 무료 모델로 동작
      </div>
    </div>
  );
}

function NavGroup({
  items,
  pathname,
  onNavigate,
}: {
  items: NavItem[];
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <ul className="flex flex-col gap-0.5">
      {items.map(({ href, label, icon: Icon }) => {
        const active = isActive(pathname, href);
        return (
          <li key={href}>
            <Link
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex h-8 items-center gap-2.5 rounded-sm px-2.5 text-small transition-colors duration-150",
                active
                  ? "bg-accent-light font-medium text-heading [&_svg]:text-accent"
                  : "text-secondary hover:bg-surface-hover hover:text-primary",
              )}
            >
              <Icon className="size-[18px] shrink-0" strokeWidth={1.8} />
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
