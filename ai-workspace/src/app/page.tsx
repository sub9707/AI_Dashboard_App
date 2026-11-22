import { LayoutDashboard } from "lucide-react";
import { PlaceholderPage } from "@/components/layout/placeholder-page";

export default function DashboardPage() {
  return (
    <PlaceholderPage
      title="Dashboard"
      description="문서 현황, AI 사용량, 시스템 상태를 한눈에 확인합니다."
      icon={LayoutDashboard}
      topics="18"
      features={["통계 요약", "최근 활동", "문서 현황", "AI 사용량", "시스템 상태"]}
    />
  );
}
