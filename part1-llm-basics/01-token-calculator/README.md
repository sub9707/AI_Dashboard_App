# 01. LLM 아키텍처와 Token, Context Window

> PART 1. LLM 기초와 API 활용

**실습:** 토큰 계산기

상태: 완료 (6단계까지 구현, 7단계는 생략하고 개념으로 정리)

## 학습 범위

- [x] 다음 토큰 예측과 자기회귀 생성
- [x] BPE 토크나이저와 언어별 토큰 효율
- [x] Context Window, 출력 공간 예약, finish_reason
- [x] Prefill, Decode와 응답 속도(TTFT)
- [x] 토큰 수를 세는 세 가지 방법과 usage 기록

## 학습 노트

- 개념: [concepts.md](../docs/01/concepts.md)
- 구현 기록:
  - [1일차: 토큰화 함수](../docs/01/day1-tokenizer.md)
  - [2일차: 화면과 토큰 시각화](../docs/01/day2-screen.md)
  - [3일차: Gemini 라우트, Context Window, 비교 실험](../docs/01/day3-gemini.md)
