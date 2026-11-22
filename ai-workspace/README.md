# AI WorkSpace

기업용 AI 지식관리 및 업무 자동화 플랫폼. 지금은 레이아웃, 테마, 공통 컴포넌트만 있는 껍데기이고,
커리큘럼 주제를 진행하면서 각 화면을 채운다.

## 실행

```bash
npm install
npm run dev     # http://localhost:3000
```

## 구조

```
src/
├─ app/
│  ├─ globals.css         # 디자인 토큰 (라이트/다크 CSS 변수 → Tailwind 유틸리티)
│  ├─ layout.tsx          # 폰트(Geist), Providers, AppShell
│  ├─ providers.tsx       # next-themes, Toast
│  ├─ page.tsx            # Dashboard
│  ├─ assistant/ documents/ knowledge/ automation/ monitoring/ settings/
│  └─ ui/                 # 공통 컴포넌트 카탈로그 (/ui)
├─ components/
│  ├─ layout/             # AppShell, Sidebar, ThemeToggle, PlaceholderPage
│  └─ ui/                 # 공통 컴포넌트 (index.ts에서 일괄 export)
└─ lib/
   ├─ cn.ts               # className 병합 (커스텀 폰트 크기 토큰 등록 포함)
   └─ navigation.ts       # 메뉴 정의 (메뉴 추가는 여기서만)
```

## 디자인 토큰 사용법

색, 반경, 폰트 크기는 `globals.css`에만 정의하고 컴포넌트에서는 유틸리티 클래스만 쓴다. HEX 직접 사용 금지.

| 용도 | 클래스 |
|---|---|
| 배경 | `bg-background` `bg-sidebar` `bg-surface` `bg-surface-secondary` `bg-surface-hover` |
| 텍스트 | `text-heading` `text-primary` `text-secondary` `text-muted` |
| 테두리 | `border-border` `border-border-strong` |
| 강조 | `bg-accent` `text-accent` `bg-accent-light` `border-accent-border` |
| 상태 | `text-success` `text-warning` `text-error` `bg-success-bg` ... |
| 폰트 크기 | `text-page`(24) `text-section`(18) `text-card`(15) `text-body`(14) `text-small`(13) `text-caption`(12) |
| 반경 | `rounded-sm`(3px) `rounded-md`(4px) `rounded-lg`(5px) |

다크 모드는 `<html class="dark">`에서 같은 변수 이름의 값만 바뀌므로, 컴포넌트에 `dark:` 클래스를 따로 쓸 필요가 없다.

## 공통 컴포넌트

`import { Button, Card, ... } from "@/components/ui"`

| 분류 | 컴포넌트 |
|---|---|
| 액션 | `Button` (primary, secondary, ghost, danger / sm, md, icon, icon-sm / loading), `Dropdown` |
| 입력 | `Input`, `Textarea`, `Select`, `Switch`, `Field` (라벨, 힌트, 에러) |
| 표시 | `Badge`, `StatusDot`, `Stat`, `StatGroup`, `Kbd`, `Separator` |
| 구조 | `PageHeader`, `SectionHeader`, `Card` (`CardHeader`, `CardContent`, `CardFooter`), `Tabs`, `Segmented` |
| 데이터 | `Table` (`THead`, `TBody`, `Tr`, `Th`, `Td` / `numeric`) |
| 오버레이 | `Modal`, `Drawer` (네이티브 `<dialog>`), `useToast` |
| 상태 | `Spinner`, `Skeleton`, `EmptyState` |

새 화면을 만들 때는 `/ui` 페이지에서 실제 모양을 확인하고 골라 쓴다.
기능이 필요해지는 시점에 추가할 라이브러리: TanStack Table(문서 목록), Recharts(Monitoring), React Flow(Automation).

## 화면별 진행 상황

- [ ] AI Backend — Next.js + FastAPI 분리, Provider Adapter, API Key 관리 (05, 06)
- [ ] 게스트 세션 — 세션 쿠키, 소유권 검증, 대화 이력 저장, 요청 추적 ID (07)
- [ ] AI Assistant — 채팅, Streaming, 함수 실행 통제, 모델 선택, Fallback (01~04, 08~10)
- [ ] Documents — 업로드 검증, 중복 검사, 비동기 처리, 요약, JSON 추출 (02, 03, 11)
- [ ] Knowledge Base — Embedding, 문서 격리, RAG, 평가 세트, Hybrid Search (12~14)
- [ ] Automation — Agent 실행 통제, LangGraph와 사람 승인, MCP 권한 경계 (15~17)
- [ ] Monitoring — 검색, 답변 품질 평가, 요청 추적, 토큰, 비용, 응답 시간 (18)
- [ ] Dashboard — 전체 요약 (18)
- [ ] Settings — Provider, 모델별 기능 표, Routing, 사용 한도, 관리자 기능 (06, 08, 10, 19)
- [ ] 보안 점검과 배포 (19)

## 보안 기본 원칙 (로그인 없이 게스트 세션으로 운영)

- 세션 ID는 서버가 발급하고 서명한 `httpOnly` 쿠키로만 전달한다.
- `user_id`는 요청 본문이 아니라 세션에서 꺼낸다. 모든 조회와 수정에 소유권 조건을 건다.
- 벡터 검색에도 소유자 필터를 건다. 검색 범위는 내 문서와 공용 샘플 문서뿐이다.
- 업로드 파일은 공개 URL로 열지 않고, 서버에서 소유권을 확인한 뒤 내려준다.
- API Key는 서버 환경변수에만 둔다. 결제수단을 연결하지 않은 계정을 쓴다.
- 요청 횟수 제한은 세션과 IP를 함께 본다.
