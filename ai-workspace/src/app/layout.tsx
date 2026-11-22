import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { AppShell } from "@/components/layout/app-shell";
import { Providers } from "./providers";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "AI WorkSpace", template: "%s · AI WorkSpace" },
  description: "기업용 AI 지식관리 및 업무 자동화 플랫폼",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // next-themes가 html class를 바꾸므로 suppressHydrationWarning 필요
    <html lang="ko" suppressHydrationWarning className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body>
        <Providers>
          <AppShell>{children}</AppShell>
        </Providers>
      </body>
    </html>
  );
}
