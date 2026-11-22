"use client";

import { useState, type ReactNode } from "react";
import { Download, MoreHorizontal, Pencil, Plus, Search, Trash2 } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  Drawer,
  Dropdown,
  EmptyState,
  Field,
  Input,
  Kbd,
  Modal,
  PageHeader,
  Segmented,
  Select,
  Skeleton,
  Spinner,
  Stat,
  StatGroup,
  StatusDot,
  Switch,
  Table,
  Tabs,
  TBody,
  Td,
  Textarea,
  Th,
  THead,
  Tr,
  useToast,
} from "@/components/ui";

/** 공통 컴포넌트 카탈로그. 새 화면을 만들 때 여기서 골라 쓴다 (표시 데이터는 모두 예시) */
export default function UiGalleryPage() {
  const toast = useToast();
  const [tab, setTab] = useState("all");
  const [range, setRange] = useState("7d");
  const [on, setOn] = useState(true);
  const [modal, setModal] = useState(false);
  const [drawer, setDrawer] = useState(false);

  return (
    <>
      <PageHeader
        title="UI Components"
        description="디자인 토큰 기반 공통 컴포넌트 모음 (src/components/ui)"
        actions={
          <Button variant="primary">
            <Plus /> Primary Action
          </Button>
        }
      />

      <div className="flex flex-col gap-10">
        <Section title="Button">
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="primary">Primary</Button>
            <Button>Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">
              <Trash2 /> Danger
            </Button>
            <Button loading>Loading</Button>
            <Button disabled>Disabled</Button>
            <Button size="sm">Small</Button>
            <Button size="icon" aria-label="다운로드">
              <Download />
            </Button>
          </div>
        </Section>

        <Section title="Form">
          <div className="grid max-w-3xl gap-4 md:grid-cols-2">
            <Field label="문서 제목" hint="최대 100자">
              {(id) => <Input id={id} placeholder="예: 2026 보안 정책" />}
            </Field>
            <Field label="모델">
              {(id) => (
                <Select
                  id={id}
                  options={[
                    { value: "a", label: "Provider A / Model 1" },
                    { value: "b", label: "Provider B / Model 2" },
                  ]}
                />
              )}
            </Field>
            <Field label="검색" error="검색어를 입력하세요">
              {(id) => (
                <div className="relative">
                  <Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted" />
                  <Input id={id} aria-invalid className="pl-8" placeholder="문서 검색" />
                </div>
              )}
            </Field>
            <Field label="비활성 입력">{(id) => <Input id={id} disabled value="읽기 전용" readOnly />}</Field>
            <Field label="System Prompt" className="md:col-span-2">
              {(id) => <Textarea id={id} placeholder="모델에게 전달할 지시문" />}
            </Field>
            <label className="flex items-center gap-2 text-small">
              <Switch checked={on} onCheckedChange={setOn} label="Streaming 사용" />
              Streaming 사용
            </label>
          </div>
        </Section>

        <Section title="Badge, Status">
          <div className="flex flex-wrap items-center gap-2">
            <Badge>Neutral</Badge>
            <Badge tone="accent">Selected</Badge>
            <Badge tone="success">Completed</Badge>
            <Badge tone="warning">Processing</Badge>
            <Badge tone="error">Failed</Badge>
            <span className="mx-2 h-4 w-px bg-border" />
            <StatusDot tone="success" label="Operational" />
            <StatusDot tone="warning" label="Degraded" />
            <StatusDot tone="error" label="Down" />
          </div>
        </Section>

        <Section title="Tabs, Segmented">
          <div className="flex flex-col gap-4">
            <Tabs
              value={tab}
              onValueChange={setTab}
              items={[
                { value: "all", label: "전체", count: 24 },
                { value: "pdf", label: "PDF", count: 18 },
                { value: "docx", label: "DOCX", count: 6 },
              ]}
            />
            <Segmented
              value={range}
              onValueChange={setRange}
              items={[
                { value: "24h", label: "24h" },
                { value: "7d", label: "7d" },
                { value: "30d", label: "30d" },
              ]}
            />
          </div>
        </Section>

        <Section title="Stat">
          <StatGroup>
            <Stat label="Requests" value="1,284" sub="최근 7일" />
            <Stat label="Tokens" value="482.1K" sub="입력 + 출력" />
            <Stat label="Avg Latency" value="1.24s" sub="p50" />
            <Stat label="Cost" value="$0.00" sub="무료 모델" />
          </StatGroup>
        </Section>

        <Section title="Table">
          <Card>
            <Table>
              <THead>
                <Tr>
                  <Th>이름</Th>
                  <Th>상태</Th>
                  <Th numeric>청크</Th>
                  <Th numeric>크기</Th>
                  <Th className="w-10" />
                </Tr>
              </THead>
              <TBody>
                {[
                  ["sample-policy.pdf", "success", "Completed", 42, "1.2 MB"],
                  ["onboarding-guide.docx", "warning", "Processing", 0, "340 KB"],
                  ["broken-scan.pdf", "error", "Failed", 0, "8.4 MB"],
                ].map(([name, tone, label, chunks, size]) => (
                  <Tr key={name as string}>
                    <Td className="font-medium">{name}</Td>
                    <Td>
                      <StatusDot tone={tone as "success"} label={label as string} />
                    </Td>
                    <Td numeric>{chunks}</Td>
                    <Td numeric>{size}</Td>
                    <Td>
                      <Dropdown
                        trigger={(p) => (
                          <Button variant="ghost" size="icon-sm" aria-label="작업" {...p}>
                            <MoreHorizontal />
                          </Button>
                        )}
                        items={[
                          { label: "이름 변경", icon: <Pencil />, onSelect: () => toast("이름 변경 선택") },
                          { label: "삭제", icon: <Trash2 />, danger: true, onSelect: () => toast("삭제 선택", "error") },
                        ]}
                      />
                    </Td>
                  </Tr>
                ))}
              </TBody>
            </Table>
          </Card>
        </Section>

        <Section title="Card">
          <Card className="max-w-md">
            <CardHeader title="Card Title" description="설명 텍스트" actions={<Badge tone="accent">New</Badge>} />
            <CardContent className="text-body text-secondary">카드는 기본 그림자 없이 테두리로만 구획합니다.</CardContent>
            <CardFooter>
              <Button variant="ghost">취소</Button>
              <Button variant="primary">저장</Button>
            </CardFooter>
          </Card>
        </Section>

        <Section title="Modal, Drawer, Toast">
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => setModal(true)}>Modal 열기</Button>
            <Button onClick={() => setDrawer(true)}>Drawer 열기</Button>
            <Button onClick={() => toast("문서 업로드가 완료되었습니다.", "success")}>Toast</Button>
            <Button onClick={() => toast("요청 한도를 초과했습니다.", "error")}>Error Toast</Button>
          </div>
          <Modal
            open={modal}
            onClose={() => setModal(false)}
            title="문서 삭제"
            description="삭제한 문서는 복구할 수 없습니다."
            footer={
              <>
                <Button variant="ghost" onClick={() => setModal(false)}>
                  취소
                </Button>
                <Button variant="danger" onClick={() => setModal(false)}>
                  삭제
                </Button>
              </>
            }
          />
          <Drawer
            open={drawer}
            onClose={() => setDrawer(false)}
            title="문서 상세"
            description="sample-policy.pdf"
            footer={<Button onClick={() => setDrawer(false)}>닫기</Button>}
          >
            <p className="text-body text-secondary">상세 정보 영역</p>
          </Drawer>
        </Section>

        <Section title="Loading, Empty">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex flex-col gap-2 rounded-md border border-border bg-surface p-4">
              <div className="flex items-center gap-2 text-small text-secondary">
                <Spinner /> 응답 생성 중
              </div>
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-4 w-2/3" />
            </div>
            <EmptyState
              title="문서가 없습니다"
              description="PDF 또는 DOCX를 업로드하세요."
              action={
                <Button variant="primary" size="sm">
                  <Plus /> 업로드
                </Button>
              }
            />
          </div>
        </Section>

        <Section title="Typography, Kbd">
          <div className="flex flex-col gap-1">
            <p className="text-page font-semibold text-heading">Page Title 24</p>
            <p className="text-section font-semibold text-heading">Section Title 18</p>
            <p className="text-card font-semibold text-heading">Card Title 15</p>
            <p className="text-body">Body 14 — 본문 텍스트</p>
            <p className="text-small text-secondary">Secondary 13 — 보조 텍스트</p>
            <p className="text-caption text-muted">Caption 12 — 캡션</p>
            <p className="mt-2 text-small text-secondary">
              검색 <Kbd>Ctrl</Kbd> <Kbd>K</Kbd>
            </p>
          </div>
        </Section>
      </div>
    </>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-3 text-caption font-medium tracking-wide text-muted uppercase">{title}</h2>
      {children}
    </section>
  );
}
