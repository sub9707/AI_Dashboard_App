# AI Learn — 웹개발자를 위한 AI Engineering 학습

기존 웹개발 역량(Next.js, React, Node.js, Python, 배포)을 바탕으로
LLM 서비스를 설계, 개발, 배포, 운영하는 역량을 만드는 19개 주제 실습 모음.

최종 목표 프로젝트: **AI WorkSpace** (기업용 AI 지식관리 및 업무 자동화 플랫폼)
주제별 실습 앱을 먼저 만들고, 결과물을 `ai-workspace/`로 통합해 나간다.
커리큘럼 한눈에 보기: `curriculum.html`

## 원칙
- 무료 LLM API(Gemini, Groq, OpenRouter 무료 모델)와 로컬 LLM(Ollama)을 우선 사용
- 결제수단을 연결하지 않은 계정만 사용해 비용 상한을 0으로 유지
- Provider Adapter와 AI 백엔드 구조를 일찍 만들어 이후 기능이 같은 기반 위에서 동작하게 함
- 보안은 마지막에 몰아서 하지 않고, 필요해지는 주제마다 함께 다룸 (세션 07, 사용량 제한 10, 업로드 11, 문서 격리 12, Agent 통제 15~17, 최종 점검 19)
- 평가 세트는 RAG를 시작할 때(13) 만들고, 검색 정확도와 답변 충실도를 나눠 측정
- AI가 만든 코드는 그대로 쓰지 않고, 동작 원리를 직접 설명할 수 있을 때까지 이해
- 주제마다 블로그 포스팅 1편 (8단계 형식, 각 폴더 README 체크리스트)
- API Key는 항상 `.env.local`에만 두고 커밋하지 않는다

## 커리큘럼

### PART 1. LLM 기초와 API 활용

AI Assistant 기본 채팅, Streaming, Documents 요약과 Structured Output

| # | 주제 | 실습 | 폴더 | 상태 |
|---|---|---|---|---|
| 01 | LLM 아키텍처와 Token, Context Window | 토큰 계산기 | `part1-llm-basics/01-token-calculator` | ⬜ |
| 02 | Prompt Engineering과 Context Engineering | AI 문서 요약 | `part1-llm-basics/02-doc-summary` | ⬜ |
| 03 | Structured Output과 스키마 검증 | 문서 정보 JSON 추출 | `part1-llm-basics/03-structured-output` | ⬜ |
| 04 | Function Calling, Streaming, 함수 실행 통제 | 실시간 AI 채팅과 함수 실행 | `part1-llm-basics/04-function-calling-streaming` | ⬜ |

### PART 2. AI 백엔드와 Provider 추상화

프론트엔드와 AI 백엔드 분리, API Adapter, API Key 관리, 세션과 접근 제어

| # | 주제 | 실습 | 폴더 | 상태 |
|---|---|---|---|---|
| 05 | Next.js + FastAPI AI 서비스 아키텍처 | 프론트엔드와 AI 백엔드 분리 | `part2-ai-backend/05-nextjs-fastapi` | ⬜ |
| 06 | LLM Provider와 API Adapter, API Key 관리 | Gemini, Groq API 연동 | `part2-ai-backend/06-provider-adapter` | ⬜ |
| 07 | 게스트 세션, 접근 제어, 요청 추적 ID | 게스트 세션과 대화 이력 저장 | `part2-ai-backend/07-guest-session` | ⬜ |

### PART 3. Multi-LLM과 모델 관리

모델 선택, Routing, Fallback, 사용량 제한

| # | 주제 | 실습 | 폴더 | 상태 |
|---|---|---|---|---|
| 08 | OpenRouter와 Multi-LLM 아키텍처 | 모델 선택 기능 | `part3-multi-llm/08-openrouter-model-select` | ⬜ |
| 09 | Local LLM과 Ollama | 로컬 모델 연동 | `part3-multi-llm/09-local-llm-ollama` | ⬜ |
| 10 | Model Routing, Fallback, 사용량 제한 | 모델 장애 시 자동 전환과 요청 제한 | `part3-multi-llm/10-routing-fallback-limits` | ⬜ |

### PART 4. RAG와 Knowledge Base

문서 처리 파이프라인, Embedding, Vector DB, Chunking, Hybrid Search, Reranking, 평가 세트

| # | 주제 | 실습 | 폴더 | 상태 |
|---|---|---|---|---|
| 11 | 문서 업로드 검증과 비동기 처리 | 문서 업로드와 처리 파이프라인 | `part4-rag/11-document-ingestion` | ⬜ |
| 12 | Embedding, Vector Database, 문서 격리 | 문서 벡터 저장과 검색 | `part4-rag/12-embedding-vectordb` | ⬜ |
| 13 | Chunking, RAG Architecture, 평가 세트 구축 | PDF 기반 질의응답 | `part4-rag/13-chunking-rag-eval` | ⬜ |
| 14 | Hybrid Search와 Reranking | 검색 정확도 개선 | `part4-rag/14-hybrid-search-rerank` | ⬜ |

### PART 5. AI Agent와 MCP

Tool Calling, Workflow, MCP Server, 실행 통제

| # | 주제 | 실습 | 폴더 | 상태 |
|---|---|---|---|---|
| 15 | AI Agent와 실행 통제 | 업무 자동화 Agent | `part5-agent-mcp/15-agent-execution-control` | ⬜ |
| 16 | LangGraph Workflow와 사람 승인 | 다단계 작업 처리 | `part5-agent-mcp/16-langgraph-hitl` | ⬜ |
| 17 | MCP Architecture와 Server 구현, 권한 경계 | 외부 DB와 API 연결 | `part5-agent-mcp/17-mcp-server` | ⬜ |

### PART 6. 품질과 운영

Evaluation, Observability, Monitoring, Dashboard, 보안 점검, 배포

| # | 주제 | 실습 | 폴더 | 상태 |
|---|---|---|---|---|
| 18 | LLM Evaluation, Observability, Monitoring | 품질, 비용, 응답 시간 모니터링 | `part6-quality-ops/18-evaluation-observability` | ⬜ |
| 19 | 보안 점검과 배포 | 보안 점검과 Docker 배포 | `part6-quality-ops/19-security-deploy` | ⬜ |

## 최종 학습 완료 기준
- [ ] 여러 LLM API를 교체하며 사용할 수 있다.
- [ ] LLM을 활용한 웹 기능을 직접 구현할 수 있다.
- [ ] 로그인 없이도 세션 단위로 데이터와 문서 접근을 격리할 수 있다.
- [ ] RAG 기반 문서 검색 시스템을 구축하고, 검색과 답변 품질을 나눠 측정할 수 있다.
- [ ] Function Calling과 AI Agent를 실행 통제와 함께 구현할 수 있다.
- [ ] MCP Server를 개발하고 권한 경계를 지켜 외부 도구와 연결할 수 있다.
- [ ] AI 서비스의 응답 품질과 비용을 요청 단위로 추적하고 관리할 수 있다.
- [ ] 실제 서버에 배포하고 운영할 수 있다.

## 기술 스택
- Frontend: Next.js, React, TypeScript
- Backend: Python, FastAPI
- LLM: Gemini API, Groq API, OpenRouter, Anthropic API / Local: Ollama
- AI Framework: LangChain, LangGraph / Integration: MCP
- DB: PostgreSQL, pgvector (작업 큐 포함), Redis (필요할 때)
- Eval/Monitoring: LangSmith / Deploy: Docker, Nginx
