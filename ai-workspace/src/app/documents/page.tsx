import type { Metadata } from "next";
import { FileText } from "lucide-react";
import { PlaceholderPage } from "@/components/layout/placeholder-page";

export const metadata: Metadata = { title: "Documents" };

export default function DocumentsPage() {
  return (
    <PlaceholderPage
      title="Documents"
      description="PDF, DOCX 문서를 업로드하고 요약, 정보 추출 결과를 관리합니다."
      icon={FileText}
      topics="02, 03, 11"
      features={["문서 업로드", "파일 검증", "중복 검사", "처리 상태", "AI 요약", "JSON 정보 추출", "검색, 필터", "상세 Drawer"]}
    />
  );
}
