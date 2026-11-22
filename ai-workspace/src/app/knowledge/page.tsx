import type { Metadata } from "next";
import { Library } from "lucide-react";
import { PlaceholderPage } from "@/components/layout/placeholder-page";

export const metadata: Metadata = { title: "Knowledge Base" };

export default function KnowledgePage() {
  return (
    <PlaceholderPage
      title="Knowledge Base"
      description="업로드한 문서를 근거로 검색하고 질문에 답합니다."
      icon={Library}
      topics="12–14"
      features={["문서 검색", "RAG 질의응답", "세션별 문서 격리", "Chunk 정보", "Hybrid Search", "Reranking", "검색 평가"]}
    />
  );
}
