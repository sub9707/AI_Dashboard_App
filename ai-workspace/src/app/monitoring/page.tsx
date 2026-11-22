import type { Metadata } from "next";
import { Activity } from "lucide-react";
import { PlaceholderPage } from "@/components/layout/placeholder-page";

export const metadata: Metadata = { title: "Monitoring" };

export default function MonitoringPage() {
  return (
    <PlaceholderPage
      title="Monitoring"
      description="모델별 사용량, 비용, 응답 시간, 품질을 추적합니다."
      icon={Activity}
      topics="18"
      features={["요청 추적", "Token Usage", "API Cost", "Response Time", "Error Rate", "Model Usage", "검색, 답변 품질 평가"]}
    />
  );
}
