import type { Metadata } from "next";
import { MessageSquare } from "lucide-react";
import { PlaceholderPage } from "@/components/layout/placeholder-page";

export const metadata: Metadata = { title: "AI Assistant" };

export default function AssistantPage() {
  return (
    <PlaceholderPage
      title="AI Assistant"
      description="업무용 AI 채팅. 모델을 선택하고, 답변의 출처 문서를 확인합니다."
      icon={MessageSquare}
      topics="01–10"
      features={["게스트 세션별 대화 이력", "Streaming 응답", "Function Calling", "함수 실행 통제", "모델 선택", "출처 표시", "Markdown, Code Block"]}
    />
  );
}
