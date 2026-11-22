"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui";

/**
 * 라이트/다크 전환.
 * 아이콘은 html.dark 클래스로 CSS에서 분기 → 서버/클라이언트 렌더 결과가 같아 hydration mismatch 없음
 */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label="테마 전환"
      title="테마 전환"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className="text-secondary hover:text-primary"
    >
      <Sun className="hidden dark:block" />
      <Moon className="dark:hidden" />
    </Button>
  );
}
