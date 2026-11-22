import type { Metadata } from "next";
import { Settings } from "lucide-react";
import { PlaceholderPage } from "@/components/layout/placeholder-page";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <PlaceholderPage
      title="Settings"
      description="LLM Provider, 모델 라우팅, 사용 한도, 관리자 기능을 관리합니다."
      icon={Settings}
      topics="06, 08, 10, 19"
      features={["Provider 설정", "모델별 기능 표", "Routing, Fallback", "사용 한도", "관리자 기능 보호"]}
    />
  );
}
