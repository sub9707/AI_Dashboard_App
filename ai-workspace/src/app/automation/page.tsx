import type { Metadata } from "next";
import { Workflow } from "lucide-react";
import { PlaceholderPage } from "@/components/layout/placeholder-page";

export const metadata: Metadata = { title: "Automation" };

export default function AutomationPage() {
  return (
    <PlaceholderPage
      title="Automation"
      description="AI Agent 워크플로를 구성하고 실행 결과를 확인합니다."
      icon={Workflow}
      topics="15–17"
      features={["Workflow Editor", "Agent 실행", "실행 제한", "승인 절차", "MCP 도구 연결", "실행 로그"]}
    />
  );
}
