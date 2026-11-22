# 01. 토큰 계산기 — 1일차 기록

토큰 계산기 실습의 첫날 기록이다. 개발 환경과 모델을 준비하고, 라이브러리 구조를 살펴본 뒤, 텍스트를 토큰으로 쪼개는 함수 세 개를 직접 만들어 결과를 확인했다.

---

## 용어 정리

이 기록에 나오는 용어를 먼저 정리한다.

**토큰 (Token)**
LLM이 텍스트를 처리하는 단위다. 글자도 단어도 아니고, 학습 데이터에서 자주 붙어 나온 바이트 묶음이다. 모델은 텍스트를 직접 읽지 않고, 토큰마다 붙은 정수 번호의 배열을 입력으로 받는다. API 비용, 처리 한도, 응답 속도가 모두 토큰 수를 기준으로 정해진다.

**토큰 ID**
토큰 하나에 붙은 정수 번호다. `"hello"`가 `24912`처럼 하나의 숫자로 바뀐다.

**토크나이저 (Tokenizer)**
텍스트를 토큰 ID 배열로 바꾸고(encode), 반대로 토큰 ID를 텍스트로 되돌리는(decode) 도구다. 모델과 한 몸이라서, 모델이 학습할 때 쓴 토크나이저와 같은 것을 써야 같은 결과가 나온다. 그래서 회사마다, 모델 세대마다 토크나이저가 다르다.

**BPE (Byte Pair Encoding)**
토큰 사전을 만드는 알고리즘이다. 텍스트를 바이트 단위로 쪼갠 뒤, 가장 자주 붙어 나오는 쌍을 하나로 합치는 일을 정해 둔 횟수만큼 반복한다. 예를 들어 `l o w`에서 `lo w`, 다시 `low`가 되는 식이다. 그 결과 자주 쓰는 단어는 토큰 하나가 되고, 드문 글자는 잘게 쪼개진 채 남는다. GPT 계열을 비롯한 대부분의 LLM이 이 방식이나 비슷한 방식을 쓴다.

**인코딩 (Encoding)**
토크나이저의 규칙 세트에 붙인 이름이다. 이번 실습에서는 OpenAI의 두 인코딩을 썼다.

| 인코딩 | 쓰는 모델 | 어휘 수 |
|---|---|---|
| `o200k_base` | GPT-4o 이후 | 약 20만 |
| `cl100k_base` | GPT-4, GPT-3.5 | 약 10만 |

어휘가 많을수록 더 긴 묶음을 토큰 하나로 처리할 수 있어서, 같은 문장도 토큰 수가 적게 나오는 경향이 있다.

**ranks (어휘 사전)**
인코딩의 실제 데이터다. 어떤 바이트 묶음이 몇 번 토큰인지 적힌 표인데, BPE 학습에서 합쳐진 순서대로 번호가 붙기 때문에 순위(rank)라고 부른다. 번호가 작을수록 일찍 합쳐진, 자주 나오는 묶음이다. tiktoken에서는 이 rank가 그대로 토큰 ID다. 항목이 수십만 개라 파일 하나가 수 MB다.

**Tiktoken 클래스와 인스턴스**
`Tiktoken` 클래스는 텍스트를 바이트로 쪼개고 사전을 보며 합치는 알고리즘, 즉 설계도다. 여기에 ranks를 넣어 `new Tiktoken(ranks)`를 실행하면 실제로 `encode()`와 `decode()`를 할 수 있는 인코더 하나가 만들어지는데, 이것이 인스턴스다. 알고리즘은 같고 사전만 바꿔 끼우면 다른 인코딩의 인코더가 된다.

**UTF-8 바이트**
컴퓨터가 글자를 저장하는 방식이다. 글자마다 바이트 수가 다르다. 영문 `a`는 1바이트, 한글 `안`은 3바이트, 이모지 `🚀`는 4바이트다. BPE는 이 바이트를 재료로 토큰을 만들기 때문에, 바이트가 많은 글자일수록 토큰도 많이 쓰는 경향이 있다.

**대체 문자 `�` (U+FFFD)와 partial**
한 글자의 바이트가 여러 토큰으로 나뉘면, 토큰 하나만 decode했을 때 글자를 완성할 수 없다. 이때 디코더는 깨진 바이트 자리에 대체 문자 `�`를 넣는다. 이번 실습에서는 토큰 하나를 decode한 결과에 `�`가 있으면 그 토큰을 **바이트 조각(partial)**으로 표시했다.

**Context Window**
모델이 한 번에 다룰 수 있는 토큰 수의 상한이다. 보통 입력과 출력을 합친 값이다. 이후 5단계에서 다룬다.

**정적 import와 동적 import**
파일 맨 위에 쓰는 `import ... from "..."`는 정적 import다. 이 파일을 불러오는 순간 무조건 같이 불러오고 번들에 포함된다. 함수처럼 호출하는 `import("...")`는 동적 import다. 실행 중에 필요해지는 시점에 불러오고, Promise를 반환한다.

**조건부 export (`package.json`의 `exports`)**
패키지 이름 뒤에 붙는 import 경로가 실제로 어떤 파일로 연결되는지 정한 규칙이다. 같은 경로라도 TypeScript가 볼 때는 `.d.ts`, `require()`로 부를 때는 `.cjs`, 그 외에는 `.js`를 주는 식으로 조건별로 다른 파일을 내준다.

**`.d.ts` (타입 선언 파일)**
실행되지 않고 타입 정보만 담은 파일이다. 라이브러리를 빌드할 때 TypeScript 컴파일러가 소스에서 타입만 뽑아 자동으로 만든다.

**Promise 캐시**
비동기 작업의 결과가 아니라 진행 중인 작업 자체(Promise)를 저장해 두는 방식이다. 작업이 끝나기 전에 같은 요청이 다시 들어와도 새로 시작하지 않고 진행 중인 작업을 함께 기다리게 된다.

---

## 진행 방식

토큰 계산기는 다음 순서로 만든다. 오늘은 2단계까지 진행했다.

| 단계 | 내용 | 상태 |
|---|---|---|
| 0 | API Key 발급, 사용할 모델 선택 | 완료 |
| 1 | Next.js 프로젝트 생성, 패키지 설치, 환경변수 파일 | 완료 |
| 2 | 토큰화 함수 만들기 (`lib/tokenizer.ts`)와 콘솔 확인 | 완료 |
| 3 | 입력 화면과 토큰 분할 시각화 | |
| 4 | Gemini `countTokens` 서버 라우트 | |
| 5 | Context Window 사용률과 출력 예약 | |
| 6 | 비교 실험과 결과표 작성 | |
| 7 (선택) | `generateContent`의 usage와 `finish_reason` 확인 | |

토큰 계산 로직은 화면 코드와 섞지 않고 `lib/tokenizer.ts`에 순수 함수로 분리했다. 나중에 AI WorkSpace 본 프로젝트로 그대로 옮겨서 쓰기 위해서다.

---

## 0단계. API Key와 모델 선택

Google AI Studio에서 Gemini API Key를 발급했다. 결제 계정을 연결하지 않은 프로젝트로 만들었다. 이렇게 하면 무료 한도를 넘어도 요금이 청구되지 않고 요청만 거절되기 때문에, 비용 상한이 0으로 고정된다.

사용할 모델은 AI Studio의 모델 목록과 Rate Limit 페이지를 보고 정했다.

![AI Studio 모델 목록](images/00-ai-studio-models.png)

Rate Limit 페이지에서 확인한 텍스트 모델의 무료 한도는 다음과 같았다.

| 모델 | 분당 요청 (RPM) | 분당 토큰 (TPM) | 하루 요청 (RPD) |
|---|---|---|---|
| Gemini 2.5 Flash, 3 Flash, 3.6 Flash, 3.8 Flash | 5 | 250K | 20 |
| Gemini 2.5 Flash Lite | 10 | 250K | 20 |
| Gemini 3.1 Flash Lite, 3.5 Flash Lite | 15 | 250K | 500 |
| Gemma 4 26B, 31B | 30 | 16K | 14.4K |
| Gemini Embedding 1, 2 | 100 | 30K | 1K |

가장 최신이고 품질이 좋은 Flash 모델은 하루 20회밖에 쓸 수 없었다. 개발하면서 몇 번 테스트하다 보면 금방 다 쓰는 양이고, 배포 데모라면 방문자 전체가 하루 20번을 나눠 쓰게 된다. 그래서 다음과 같이 정했다.

- **기본 모델:** Gemini 3.5 Flash Lite. 하루 500회로 가장 넉넉한 최신 Lite 모델이다.
- **품질 비교용:** Gemini 3.8 Flash. 같은 질문에 대한 답변 차이를 볼 때만 쓴다.
- **예비 후보:** Gemma 4. 요청 수 한도는 넉넉하지만 분당 토큰 한도가 작아 긴 문서에는 불리하다. 이후 Fallback 단계에서 활용을 검토한다.

코드에 넣을 정확한 모델 ID는 화면 표시 이름과 다를 수 있어서, AI Studio의 Get code에서 확인한 문자열을 쓴다.

---

## 1단계. 프로젝트 생성

`part1-llm-basics/01-token-calculator` 폴더에 Next.js 프로젝트를 만들고 패키지 두 개를 설치했다.

```powershell
npx create-next-app@latest . --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm
npm install js-tiktoken @google/genai
```

- `js-tiktoken`: OpenAI 토크나이저의 JavaScript 구현이다. 브라우저에서 토큰을 셀 때 쓴다.
- `@google/genai`: Gemini 공식 SDK다. 4단계에서 서버에서 정확한 토큰 수를 받아올 때 쓴다.

API Key는 서버에서만 읽도록 `.env.local`에 넣었다. 키 이름만 적은 `.env.example`도 함께 만들었다. `.env.local`은 Git에 올라가지 않아야 하고, `.env.example`은 다른 사람이 어떤 값이 필요한지 알 수 있도록 커밋 대상으로 둔다.

```
# .env.example
GEMINI_API_KEY=
GEMINI_MODEL=
```

---

## 라이브러리 구조 살펴보기

함수를 만들기 전에 `js-tiktoken`이 어떻게 생겼는지 직접 열어 봤다.

### Gemini 토크나이저는 없다

`js-tiktoken`의 타입 정의를 보면 지원하는 인코딩과 모델 목록이 있는데, 전부 OpenAI 모델이다.

```ts
type TiktokenEncoding = "gpt2" | "r50k_base" | "p50k_base" | "p50k_edit" | "cl100k_base" | "o200k_base";
type TiktokenModel = "davinci-002" | ... | "gpt-4o" | ... | "gpt-5-chat-latest";
```

Gemini는 토크나이저 파일을 공개하지 않는다. 그래서 브라우저에서 Gemini 토큰 수를 정확히 셀 방법은 없고, 정확한 값은 Gemini의 `countTokens` API로만 얻을 수 있다. 이 실습에서 `js-tiktoken`은 타이핑할 때마다 네트워크 없이 보여주는 **근사치**와 BPE가 텍스트를 쪼개는 모양을 확인하는 용도로 쓰고, 정확한 값은 4단계에서 API로 받는다. 토큰을 세는 방법은 세 가지로 정리된다.

| 방법 | 정확도 | 용도 |
|---|---|---|
| 로컬 토크나이저 (`js-tiktoken`) | 해당 토크나이저를 쓰는 모델만 정확, 나머지는 근사치 | 입력 중 실시간 미리보기 |
| Provider 토큰 카운트 API (Gemini `countTokens`) | 해당 모델 기준 정확 | 보내기 전 한도 검사 |
| 응답의 `usage` 필드 | 실제 과금 기준 | 비용 기록 |

### 폴더 구조

`node_modules/js-tiktoken/dist`에는 같은 이름의 파일이 확장자만 다르게 세 벌씩 있었다.

| 확장자 | 역할 |
|---|---|
| `.js` | ES Module 버전. Next.js에서 `import`할 때 쓰인다 |
| `.cjs` | CommonJS 버전. `require()`용 |
| `.d.ts` | 타입 정의. 실행되지 않고 에디터와 TypeScript가 읽는다 |

`dist/ranks/` 안에는 인코딩마다 사전 파일이 하나씩 있고, `dist/lite.*`는 알고리즘만 담은 가벼운 진입점, `dist/index.*`는 모든 사전까지 함께 불러오는 진입점이다.

### import 경로와 실제 파일의 연결

import할 때는 `dist`를 경로에 쓰지 않는다. 경로와 파일의 연결은 패키지의 `package.json`에 있는 `exports`가 정한다.

```json
"./lite": {
  "types": "./dist/lite.d.ts",
  "require": "./dist/lite.cjs",
  "default": "./dist/lite.js"
},
"./ranks/o200k_base": {
  "types": "./dist/ranks/o200k_base.d.ts",
  "require": "./dist/ranks/o200k_base.cjs",
  "default": "./dist/ranks/o200k_base.js"
}
```

키의 맨 앞 `.`을 패키지 이름으로 바꾸면 import 경로가 된다. 그래서 `js-tiktoken/lite`, `js-tiktoken/ranks/o200k_base`로 가져온다. 이 패키지는 `./ranks/*` 같은 와일드카드 대신 인코딩마다 키를 하나씩 적어 두었다. 그래서 동적 import 경로를 변수로 조합하지 않고, 인코딩마다 경로 문자열을 통째로 적어야 했다.

사전 파일의 타입 선언을 보면 `default`로 사전 객체 하나를 내보낸다.

```ts
// dist/ranks/o200k_base.d.ts
declare const encoder: {
  pat_str: string;                         // 텍스트를 미리 쪼개는 정규식
  special_tokens: Record<string, number>;  // <|endoftext|> 같은 특수 토큰
  bpe_ranks: string;                       // 바이트 묶음과 순위를 압축한 사전
};
export default encoder;
```

이 모양이 `Tiktoken` 생성자가 요구하는 `TiktokenBPE` 타입과 같다. 그래서 동적 import 결과에서 `default`를 꺼내 생성자에 넣으면 된다.

### `core-71f59181.d.ts`의 짧은 이름들

`Tiktoken` 클래스의 타입은 `core-71f59181.d.ts`라는 파일에 있었다.

```ts
interface TiktokenBPE {
    pat_str: string;
    special_tokens: Record<string, number>;
    bpe_ranks: string;
}
declare class Tiktoken {
    constructor(ranks: TiktokenBPE, extendedSpecialTokens?: Record<string, number>);
    encode(text: string, allowedSpecial?: Array<string> | "all", disallowedSpecial?: Array<string> | "all"): number[];
    decode(tokens: number[]): string;
}

export { TiktokenEncoding as T, Tiktoken as a, TiktokenModel as b, TiktokenBPE as c, getEncodingNameForModel as g };
```

생성자가 `TiktokenBPE`를 인자로 받는다는 것을 여기서 확인했다. `new Tiktoken()`처럼 인자 없이 만들 수 없는 이유다.

마지막 줄의 `as T`, `as a` 같은 짧은 이름은 사람이 쓴 게 아니라 번들러가 만든 것이다. `index`와 `lite` 두 진입점이 함께 쓰는 코드를 공용 파일로 떼어 내면서 내부용 export 이름을 짧게 바꾼 것이다. 실제 진입점인 `lite.d.ts`는 이 이름들을 원래 이름으로 되돌려 내보낸다.

```ts
// dist/lite.d.ts
export { a as Tiktoken, c as TiktokenBPE, T as TiktokenEncoding, b as TiktokenModel, g as getEncodingNameForModel } from './core-71f59181.js';
```

`node_modules` 안의 파일은 사람이 읽으라고 만든 게 아니라, 원래 소스를 빌드 도구가 기계가 쓰기 좋게 변환한 결과물이다. 라이브러리를 만든 사람들도 평범한 이름으로 TypeScript를 썼고, `.d.ts` 생성과 이름 축약은 빌드 과정에서 자동으로 일어난다.

---

## 2단계. 토큰화 함수 만들기

`src/lib/tokenizer.ts`에 타입 하나와 함수 세 개를 만들었다.

```ts
import { Tiktoken } from "js-tiktoken/lite"
import type { TiktokenBPE, TiktokenEncoding } from "js-tiktoken";

type TokenPiece = {
    id: number;
    text: string;
    partial: boolean;
}

const tokenMap = new Map<TiktokenEncoding, Promise<Tiktoken>>();

const getTokenizer = async (name: TiktokenEncoding) => {
    const tokenInstance = tokenMap.get(name);
    if (tokenInstance) return tokenInstance;
    const encodingPromise = async (name: TiktokenEncoding) => {
        let ranks: TiktokenBPE;
        if (name === 'o200k_base') {
            ranks = (await import("js-tiktoken/ranks/o200k_base")).default
        }
        else if (name === 'cl100k_base') {
            ranks = (await import("js-tiktoken/ranks/cl100k_base")).default
        }

        else {
            throw new Error(`Invalid ranks name:${name}`)
        }
        const encoder = new Tiktoken(ranks);
        return encoder;
    }

    const encoded = encodingPromise(name).catch(
        (error) => {
            tokenMap.delete(name);
            throw error;
        }
    );
    tokenMap.set(name, encoded);
    return encoded
}

const tokenize = (enc: Tiktoken, text: string):TokenPiece[] => {
    const tokenIds = enc.encode(text);

    return tokenIds.map((id)=>{
        const decodedString = enc.decode([id]);
        return {
            id,
            text: decodedString,
            partial: decodedString.includes("�")
        }
    });
}

const utf8Bytes = (text: string) => {
    return new TextEncoder().encode(text).length
}

export { getTokenizer, tokenize, utf8Bytes, type TokenPiece }
```

### import를 두 갈래로 나눈 이유

`Tiktoken` 클래스는 `js-tiktoken/lite`에서 가져왔다. 기본 경로 `js-tiktoken`에서 가져오면 모든 인코딩의 사전이 번들에 함께 들어가서, 처음 페이지를 열 때 쓰지도 않을 수 MB짜리 파일을 여러 개 내려받게 된다. `lite`에서는 알고리즘만 가져오고, 사전은 사용자가 고른 인코딩 하나만 동적 import로 필요할 때 불러온다.

타입은 `import type`으로 기본 경로에서 가져왔다. 타입만 가져오는 import는 빌드할 때 지워지기 때문에, 기본 경로를 써도 사전이 번들에 들어가지 않는다.

### `TokenPiece` 타입

토큰 하나를 화면에 그리는 데 필요한 정보의 모양이다. `encode()`는 숫자 배열만 주기 때문에, 3단계에서 토큰 분할을 화면에 그리려면 토큰마다 정보를 묶어야 한다.

| 필드 | 담는 것 | 화면에서 쓰는 곳 |
|---|---|---|
| `id` | 토큰 ID | 마우스를 올렸을 때 표시, 토큰 ID 보기 모드, React `key` |
| `text` | 그 토큰이 나타내는 문자열 | 색깔 칸 안에 표시할 글자 |
| `partial` | 바이트 조각인지 | 조각 토큰만 점선 등으로 구분 표시 |

`tokenize`가 만들어 반환하는 쪽과, 3단계 화면 컴포넌트가 받아서 그리는 쪽이 같은 타입을 공유하도록 export했다. 타입은 `type` 키워드를 붙여 export해야 한다. Next.js 설정(`isolatedModules`)에서는 파일을 하나씩 따로 변환하기 때문에, 이름만 보고는 값인지 타입인지 알 수 없어서다.

`type`과 `interface` 중에서는 `type`을 골랐다. 인코딩 이름처럼 유니온 타입을 다룰 일이 있어서 한 가지 방식으로 통일하기 위해서다.

### `getTokenizer(name)`: 인코더를 가볍고 빠르게, 한 번만 만들어 건네주는 함수

인코딩 이름을 받아 그 인코딩의 인코더 인스턴스를 반환한다. 흐름은 다음과 같다.

```
getTokenizer("o200k_base")
  │
  ├─ 1. 캐시 확인 → 있으면 저장된 Promise 반환
  │
  ├─ 2. encodingPromise(name) 호출 → 즉시 Promise 반환
  │       └─ (백그라운드) 사전 동적 import → .default 꺼내기 → new Tiktoken(ranks)
  │
  ├─ 3. .catch() 연결 → 실패하면 캐시에서 지우고 에러를 다시 던짐
  │
  ├─ 4. 완성을 기다리지 않고 Promise를 바로 캐시에 저장
  │
  └─ 5. Promise 반환
```

동적 import 경로는 인코딩마다 문자열을 통째로 적었다. 경로를 템플릿 문자열로 조합하면 번들러가 빌드할 때 어떤 파일이 필요한지 알 수 없고, TypeScript도 결과 타입을 `any`로 처리해서 타입 검사가 꺼진다. 경로를 통째로 적으면 두 문제가 함께 풀린다.

동적 import의 결과는 모듈 객체 전체라서, 사전은 `default` 속성에서 꺼냈다. `(await import(...)).default`처럼 괄호로 감싸야 Promise가 풀린 뒤의 모듈에서 `default`를 찾는다.

캐시는 함수 바깥의 `Map`이다. 키는 인코딩 이름, 값은 인코더를 만드는 `Promise<Tiktoken>`이다. 인스턴스가 아니라 Promise를 저장한 이유는 동시 호출 때문이다. 인스턴스를 저장하면 사전을 불러오는 동안에는 캐시가 비어 있어서, 그 사이에 같은 요청이 들어오면 사전을 또 파싱한다. Promise를 호출 즉시 저장하면 두 번째 요청은 진행 중인 Promise를 그대로 받아서 함께 기다린다. 실제 무거운 작업은 사전 파일 다운로드보다 `new Tiktoken(ranks)`에서 수십만 개 항목을 정리하는 쪽이라, 생성 과정 전체를 묶어서 캐시했다.

Promise를 캐시하면 실패한 Promise도 캐시에 남는다. 그래서 `.catch()`에서 캐시를 지우고 받은 에러를 그대로 다시 던지게 했다. 콜백이 값을 반환하면 Promise가 실패에서 회복된 것으로 처리되기 때문에, 에러를 다시 던져야 호출한 쪽이 실패를 알 수 있다. 다음에 다시 호출하면 캐시가 비어 있으니 처음부터 다시 시도한다.

지원하지 않는 인코딩 이름이 들어오면 에러를 던진다. 에러를 반환하면 반환 타입이 `Promise<Tiktoken | Error>`처럼 섞여서 호출하는 쪽에서 매번 검사해야 하지만, 던지면 반환 타입이 `Promise<Tiktoken>` 하나로 유지된다.

### `tokenize(enc, text)`: 텍스트를 쪼개서 화면에 그리기 좋은 모양으로 바꾸는 함수

세 가지 일을 한다.

1. `enc.encode(text)`로 텍스트를 토큰 ID 배열로 바꾼다.
2. ID마다 `enc.decode([id])`로 그 토큰 하나만 다시 문자열로 바꾼다. 텍스트 전체를 한 번에 decode하면 원래 문장이 나올 뿐 토큰 경계가 보이지 않기 때문에 하나씩 바꾼다.
3. 바꾼 문자열에 `"�"`가 들어 있으면 `partial: true`로 표시한다.

인코더는 이미 준비된 것을 인자로 받기 때문에 비동기 작업이 없고, `async`도 필요 없다.

### `utf8Bytes(text)`: UTF-8 바이트 수를 세는 함수

브라우저 내장 `TextEncoder`로 텍스트를 UTF-8 바이트 배열로 바꾸고 그 길이를 반환한다. 화면에 글자 수, 바이트 수, 토큰 수를 나란히 보여주기 위해 만들었다. BPE는 바이트를 합쳐 토큰을 만들기 때문에, 바이트 수를 같이 보면 한국어가 왜 토큰을 더 쓰는지 숫자로 설명할 수 있다.

---

## 결과 확인

화면을 만들기 전에 `src/app/page.tsx`에서 다섯 문자열을 두 인코딩으로 쪼개 콘솔에 출력했다.

```tsx
"use client";

import { useEffect } from "react";
import { getTokenizer, tokenize, utf8Bytes } from "@/lib/tokenizer";

const SAMPLES = [
  "hello world",
  "안녕하세요",
  "토큰은 글자가 아닙니다",
  "🚀",
  '{"name": "kim", "age": 30}',
];

export default function Home() {
  useEffect(() => {
    const run = async () => {
      const o200k = await getTokenizer("o200k_base");
      const cl100k = await getTokenizer("cl100k_base");

      const summary = SAMPLES.map((text) => ({
        입력: text,
        글자수: [...text].length,
        바이트수: utf8Bytes(text),
        o200k: tokenize(o200k, text).length,
        cl100k: tokenize(cl100k, text).length,
      }));
      console.table(summary);

      // 입력별 토큰 조각 (o200k 기준)
      for (const text of SAMPLES) {
        console.log(`▼ ${text}`);
        console.table(tokenize(o200k, text));
      }
    };

    run().catch(console.error);
  }, []);

  return <main>콘솔을 확인하세요</main>;
}
```

`SAMPLES`는 컴포넌트 바깥에 두어 렌더링마다 새로 만들어지지 않게 했다. `useEffect` 콜백은 직접 `async`로 만들 수 없어서 안에 `run` 함수를 만들어 호출했다. 글자 수는 `text.length`가 아니라 `[...text].length`로 셌다. JavaScript 문자열의 `length`는 UTF-16 단위라서 이모지 하나를 2로 세기 때문이다.

### 요약

![입력별 글자, 바이트, 토큰 수](images/01-summary.png)

| 입력 | 글자 수 | 바이트 수 | o200k | cl100k |
|---|---|---|---|---|
| `hello world` | 11 | 11 | 2 | 2 |
| `안녕하세요` | 5 | 15 | 2 | 5 |
| `토큰은 글자가 아닙니다` | 12 | 32 | 8 | 14 |
| `🚀` | 1 | 4 | 2 | 3 |
| `{"name": "kim", "age": 30}` | 26 | 26 | 12 | 12 |

영어와 JSON은 두 인코딩의 결과가 같았지만, 한국어와 이모지는 크게 달랐다. `안녕하세요`는 o200k에서 2토큰, cl100k에서 5토큰이다. 어휘 사전이 큰 인코딩일수록 한국어 효율이 좋아진다는 것이 숫자로 드러났다.

### hello world

![hello world 토큰 분할](images/02-hello-world.png)

`hello`와 ` world` 두 토큰으로 나뉘었다. 두 번째 토큰은 앞의 공백을 포함한 ` world`다. BPE는 공백과 단어를 묶어 하나의 토큰으로 만들기 때문에, 영어 문장은 단어 수와 토큰 수가 거의 같게 나온다.

### 안녕하세요

![안녕하세요 토큰 분할](images/03-annyeong.png)

`안`과 `녕하세요`로 나뉘었다. 사람은 `안녕`과 `하세요`로 끊는 게 자연스럽지만, BPE는 뜻이 아니라 순위대로 합친다. `녕하세요`를 이루는 쌍들이 사전에서 순위가 높아 먼저 합쳐졌고, `안녕하세요` 전체는 사전에 없어서 `안`이 따로 남았다. 토큰 경계는 사람이 생각하는 단어 경계와 다를 수 있다.

### 토큰은 글자가 아닙니다

![토큰은 글자가 아닙니다 토큰 분할](images/04-token-sentence.png)

열두 글자가 여덟 토큰이 되었다. 눈에 띄는 것은 `아닙니다`의 `닙`이다. 토큰을 순서대로 보면 ` 아�`, `�`, `니다`인데, 첫 토큰은 공백과 `아`에 `닙`의 바이트 일부가 붙은 것이고, 두 번째 토큰이 `닙`의 나머지 바이트다. 그래서 두 토큰 모두 혼자서는 `닙`을 완성하지 못해 `�`가 보이고 `partial: true`가 된다. `닙`처럼 상대적으로 덜 쓰이는 글자는 3바이트가 한 토큰으로 합쳐져 있지 않아서 앞뒤 토큰에 걸쳐 나뉜다. 이모지 같은 특수한 글자만이 아니라 **일반 한글도 바이트 단위로 쪼개질 수 있다**는 것을 보여준다.

### 🚀

![🚀 토큰 분할](images/05-rocket.png)

글자 하나가 토큰 두 개가 되었고, 둘 다 `�`로 표시되는 바이트 조각이다. 🚀는 4바이트인데, 이 4바이트를 통째로 합친 묶음이 사전에 없어서 작은 묶음 두 개로 나뉘었다. 두 토큰을 함께 decode해야 🚀가 된다.

### JSON

![JSON 토큰 분할](images/06-json.png)

26글자가 12토큰이 되었다. `{"`, `":`, ` "`, `",` 같은 기호 조합이 각각 토큰을 차지한다. 같은 정보라도 JSON 형식으로 표현하면 기호에 토큰을 쓰게 된다. LLM에 데이터를 보낼 때 형식에 따라 비용이 달라질 수 있다는 뜻이다.

---

## 다음 할 일

3단계에서는 콘솔 대신 화면을 만든다. 입력창에 텍스트를 넣으면 글자, 바이트, 토큰 수가 바로 바뀌고, 토큰마다 색깔 칸으로 나눠 보여주며, `partial`인 토큰은 점선으로 구분한다. 오늘 만든 `TokenPiece` 타입과 세 함수를 그대로 가져다 쓴다.
