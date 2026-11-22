# 01. 토큰 계산기 — 2일차 기록

토큰 계산기 실습의 둘째 날 기록이다. 1일차에 콘솔로만 확인하던 토큰화 결과를 화면으로 옮겼다. 입력창에 글을 넣으면 글자 수, 바이트 수, 두 인코딩의 토큰 수가 바로 바뀌고, 토큰마다 색깔 칸으로 나뉘어 보인다. 만드는 도중에 "글자 수"를 세는 기준이 하나가 아니라는 것을 알게 되어 따로 정리했다.

---

## 용어 정리

**UTF-16 코드 유닛**
JavaScript 문자열이 내부에서 글자를 저장하는 단위다. 한 칸이 16비트라서 `0x0000`부터 `0xFFFF`까지만 담을 수 있다. `text.length`와 `text[i]`는 이 칸을 기준으로 동작한다.

**코드 포인트 (Code Point)**
유니코드가 문자 하나하나에 붙인 고유 번호다. `A`는 `U+0041`, `가`는 `U+AC00`, `🚀`는 `U+1F680`이다. 눈에 보이지 않는 문자도 번호가 있다.

**서로게이트 쌍 (Surrogate Pair)**
번호가 `0xFFFF`보다 큰 문자를 UTF-16 두 칸으로 나눠 저장하는 방식이다. 유니코드는 `0xD800`~`0xDFFF` 구간을 글자에 배정하지 않고 비워 두었다. 앞쪽 반쪽은 `0xD800`~`0xDBFF`, 뒤쪽 반쪽은 `0xDC00`~`0xDFFF`를 쓴다. 이 범위의 값이 보이면 진짜 글자가 아니라 쌍의 반쪽이라는 뜻이다. 🚀는 `[0xD83D, 0xDE80]` 두 칸으로 저장된다.

**문자열 이터레이터**
`for...of`, 스프레드(`...`), `Array.from`이 문자열을 순회할 때 쓰는 방식이다. ES2015 명세에서 서로게이트 쌍을 만나면 두 칸을 합쳐 하나로 돌려주도록 정했다. 그래서 결과가 코드 포인트 단위가 된다. `.length`는 1995년부터 있던 기능이라 하위 호환 때문에 칸 단위 그대로 남아 있다.

**그래핌 클러스터 (Grapheme Cluster)**
사람 눈에 한 글자로 보이는 단위다. 여러 코드 포인트가 모여 그래핌 클러스터 하나를 이룰 수 있다. JavaScript에서는 `Intl.Segmenter`로 셀 수 있다.

**ZWJ (Zero Width Joiner, `U+200D`)**
앞뒤 이모지를 하나로 합쳐 그리라는 표시다. 화면에서는 너비가 0이라 보이지 않지만, 데이터로는 문자 하나이고 UTF-8로 3바이트다. 키보드로 직접 칠 수는 없고, 이모지 선택창(`Win + .`)에서 조합 이모지를 고르면 자동으로 들어간다. 코드에서는 `"‍"`로 쓴다.

**파생 값 (Derived Value)**
다른 상태에서 계산으로 얻을 수 있는 값이다. 이번 화면에서는 입력 문자열만 진짜 상태이고, 글자 수, 바이트 수, 토큰 배열은 모두 렌더링 중에 계산하는 파생 값이다. 파생 값을 `useState`에 따로 넣으면 원본과 어긋날 수 있다.

---

## 진행 방식

오늘은 3단계를 마쳤다.

| 단계 | 내용 | 상태 |
|---|---|---|
| 0 | API Key 발급, 사용할 모델 선택 | 완료 |
| 1 | Next.js 프로젝트 생성, 패키지 설치, 환경변수 파일 | 완료 |
| 2 | 토큰화 함수 만들기 (`lib/tokenizer.ts`)와 콘솔 확인 | 완료 |
| 3 | 입력 화면과 토큰 분할 시각화 | 완료 |
| 4 | Gemini `countTokens` 서버 라우트 | |
| 5 | Context Window 사용률과 출력 예약 | |
| 6 | 비교 실험과 결과표 작성 | |
| 7 (선택) | `generateContent`의 usage와 `finish_reason` 확인 | |

3단계는 다섯 개의 작은 단계로 나눠서 진행했다.

| 순서 | 내용 |
|---|---|
| 3-1 | 화면 뼈대와 입력 상태, 글자 수와 바이트 수 |
| 3-2 | 인코더를 불러와서 토큰 수 표시 |
| 3-3 | 토큰 칩 그리기 (색, 공백 표시, partial 점선) |
| 3-4 | o200k와 cl100k 나란히 비교 |
| 3-5 | 샘플 버튼 |

---

## 3-1. 화면 뼈대와 입력 상태

코드를 짜기 전에 화면을 입력 영역, 숫자 영역, 토큰 칩 영역 세 덩어리로 나눴다. 그다음 상태가 몇 개 필요한지 정했다. 진짜 상태는 **입력 문자열 하나**뿐이다. 글자 수, 바이트 수, 토큰 배열은 모두 입력 문자열에서 계산하면 나오므로 상태로 만들지 않았다.

```tsx
const [inputState, setInputState] = useState<string>('');

const inputChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
  setInputState(e.target.value);
}
```

글자 수와 바이트 수는 인코더 없이 바로 계산할 수 있어서 먼저 붙였다. 처음에는 글자 수를 `inputState.length`로 셌다. 그런데 🚀를 넣자 글자 수가 1이 아니라 2로 나왔다. `.length`는 UTF-16 칸 수를 세기 때문이다. 1일차 콘솔 코드에서 이미 `[...text].length`를 썼던 이유가 이것이었다. 같은 계산을 여러 곳에서 쓸 것이라 `lib/tokenizer.ts`로 옮겼다.

```ts
const getTextLength = (text: string): number => {
  return [...text].length;
}
```

### "글자 수"의 기준은 세 가지다

가족 이모지 `👨‍👩‍👧`를 넣자 글자 수가 5로 나왔다. 이 이모지는 코드 포인트 다섯 개로 이루어져 있다.

```
👨  U+1F468  남자
‍   U+200D   ZWJ
👩  U+1F469  여자
‍   U+200D   ZWJ
👧  U+1F467  여자아이
```

문자열 이터레이터는 서로게이트 쌍은 합쳐 주지만, ZWJ로 이어진 조합까지 하나로 보지는 않는다. 그래서 같은 문자열도 어떤 기준으로 세는지에 따라 숫자가 달라진다.

| 기준 | 세는 방법 | 👨‍👩‍👧 | 🚀 |
|---|---|---|---|
| UTF-16 코드 유닛 | `text.length` | 8 | 2 |
| 코드 포인트 | `[...text].length` | 5 | 1 |
| 그래핌 클러스터 | `Intl.Segmenter` | 1 | 1 |

같은 🚀도 번호로 세면 1, UTF-16으로 세면 2, UTF-8로 세면 4다. 숫자가 예상과 다르면 지금 어떤 단위로 세고 있는지부터 확인해야 한다. 이번에는 코드 포인트 기준을 유지했다.

---

## 3-2. 인코더를 불러와서 토큰 수 표시

`getTokenizer`는 Promise를 반환하므로 처음 렌더링할 때는 인코더가 없다. 인코더가 "없음"에서 "준비됨"으로 바뀌는 값이라 상태로 만들고, 초기값은 `null`로 두었다. `null`은 일부러 비워 뒀다는 의미로 쓴다.

```tsx
const [token_o200k, setToken_o200k] = useState<Tiktoken | null>(null);

useEffect(() => {
  const run = async () => {
    const tokenizer = await getTokenizer("o200k_base");
    setToken_o200k(tokenizer);
  }
  run().catch(console.error);
}, []);
```

`useEffect` 콜백은 직접 `async`로 만들 수 없어서 1일차처럼 안에 `run` 함수를 만들어 호출했다. 토큰 배열은 렌더링 본문에서 인코더가 있을 때만 계산한다. 토큰 수는 이 배열의 `length`다.

```tsx
let tokenArr_o200k: TokenPiece[] = [];
if (token_o200k) { tokenArr_o200k = tokenize(token_o200k, inputState); }
```

이 단계에서 실수를 여러 번 했다. 아래 "문제점과 해결" 절에 정리했다.

---

## 3-3. 토큰 칩 그리기

토큰 배열을 `map`으로 돌려 토큰 하나당 `<span>` 하나를 그렸다.

```tsx
{tokenArr_o200k.map((tkn, idx) =>
  <span
    title={String(tkn.id)}
    key={idx}
    className={`${TOKEN_COLORS[idx % TOKEN_COLORS.length]} ${tkn.partial ? "border border-dashed" : ""}`}
  >
    {tkn.text.replaceAll(' ', '·').replaceAll('\n', '↵')}
  </span>
)}
```

- **key:** 토큰 ID는 key로 쓸 수 없다. `"the the"`처럼 같은 ID가 반복되면 key가 겹친다. 토큰 배열은 입력이 바뀔 때마다 처음부터 다시 계산되므로, 이번에는 index를 key로 써도 문제가 없다.
- **색:** 색 클래스 배열을 컴포넌트 바깥에 두고 `index % 배열길이`로 돌려 썼다. Tailwind는 소스 코드에서 클래스 이름을 문자열 그대로 찾아 CSS를 만든다. 그래서 `` `bg-${color}-200` ``처럼 조합하면 CSS가 생성되지 않는다. 배열에는 `"bg-red-200"`처럼 완성된 이름을 적어야 한다.
- **공백 표시:** `" world"`의 앞 공백이 칩 안에서 보이지 않아서, 화면에 그릴 때만 공백은 `·`, 줄바꿈은 `↵`로 바꿨다. 원본 데이터는 그대로 둔다.
- **partial:** `partial`이 `true`인 토큰만 점선 테두리를 붙였다.
- **title:** 마우스를 올리면 토큰 ID가 보이게 했다.

---

## 3-4. o200k와 cl100k 나란히 비교

토글로 하나씩 보는 대신 두 줄을 나란히 보여주기로 했다. `안녕하세요`가 2토큰과 5토큰으로 갈리는 것을 한눈에 비교할 수 있기 때문이다. 인코더 상태와 토큰 배열을 하나씩 더 만들고, 칩 영역도 하나 더 그렸다.

![안녕하세요 o200k vs cl100k](images/07-annyeong-compare.png)

o200k는 `안` / `녕하세요` 2토큰이다. cl100k는 `안녕`(6바이트)을 바이트 조각 4개로 쪼갰다. cl100k 사전에는 `안`과 `녕`이 통째로 들어 있지 않다는 뜻이다. 반면 `하세요`는 cl100k에서도 한 토큰이다.

---

## 3-5. 샘플 버튼

1일차 `SAMPLES` 배열을 화면에서 바로 넣어 볼 수 있게 했다. 샘플마다 버튼을 만드는 대신, 버튼 하나를 누를 때마다 다음 샘플로 넘어가고 마지막 다음에는 처음으로 돌아가게 만들었다.

```tsx
const [inputIndex, setInputIndex] = useState<number>(0);

const inputSamples = () => {
  setInputState(SAMPLES[inputIndex % SAMPLES.length]);
  setInputIndex((prev) => prev + 1);
}
```

처음으로 돌아가는 부분은 칩 색을 돌려 쓸 때와 같은 `%` 연산이다.

### 디자인

기능을 마친 뒤 Claude에게 화면 스타일 정리를 맡겼다. 상태와 계산 로직은 그대로 두고 Tailwind 클래스만 바꿨다. 가운데 정렬, 숫자 카드 4개, 칩 줄바꿈(`flex-wrap`), 고정폭 글꼴을 적용했고, 인코더를 불러오는 동안에는 토큰 수 자리에 `…`를 표시한다.

---

## 결과 확인

샘플 다섯 개의 숫자가 1일차 콘솔 결과표와 모두 같았다.

| 입력 | 글자 | 바이트 | o200k | cl100k |
|---|---|---|---|---|
| `hello world` | 11 | 11 | 2 | 2 |
| `안녕하세요` | 5 | 15 | 2 | 5 |
| `토큰은 글자가 아닙니다` | 12 | 32 | 8 | 14 |
| `🚀` | 1 | 4 | 2 | 3 |
| `{"name": "kim", "age": 30}` | 26 | 26 | 12 | 12 |
| `👨‍👩‍👧` | 5 | 18 | 8 | 13 |
| `a` + ZWJ + `b` | 3 | 5 | 3 | 4 |

### hello world

![hello world](images/08-screen-hello-world.png)

`hello`와 `·world`로 나뉜다. 공백을 `·`로 바꿔 보여주니 BPE가 앞 공백을 단어에 붙여 토큰을 만든다는 것이 화면에서 바로 보인다.

### 안녕하세요

![안녕하세요](images/09-screen-annyeong.png)

### 토큰은 글자가 아닙니다

![토큰은 글자가 아닙니다](images/10-screen-token-sentence.png)

o200k에서 `닙`이 `·아�`와 `�` 두 칸에 걸쳐 점선으로 표시된다. cl100k에서는 열네 칸 중 아홉 칸이 바이트 조각이다.

### 🚀

![🚀](images/11-screen-rocket.png)

### JSON

![JSON](images/12-screen-json.png)

### 👨‍👩‍👧

![가족 이모지](images/13-screen-family-emoji.png)

사람에게는 한 글자인데 o200k에서 8토큰, cl100k에서 13토큰이 된다. o200k 줄에 **비어 보이는 칩 두 개**가 ZWJ다. 너비가 0이라 화면에는 아무것도 없지만 토큰 하나씩을 차지한다.

### a + ZWJ + b

![ZWJ](images/14-screen-zwj.png)

화면에는 `ab`로 보이지만 글자 3, 바이트 5다. 복사, 붙여넣기 과정에서 이런 보이지 않는 문자가 섞여 들어오면 토큰 수와 문자열 비교 결과가 몰래 바뀐다.

---

## 문제점과 해결

### 개발 서버가 3000번 포트에서 뜨지 않음

```
Error: listen EACCES: permission denied 0.0.0.0:3000
```

다른 프로그램이 3000번을 쓰고 있던 것이 아니었다. `netsh interface ipv4 show excludedportrange protocol=tcp`로 확인해 보니 `2934`~`3033` 구간이 Windows 예약 범위였다. Hyper-V, WSL, Docker가 쓰는 NAT 서비스(`winnat`)가 포트를 묶음으로 예약하는데, 부팅할 때마다 범위가 바뀐다.

- 해결 1: 다른 포트로 실행한다. `npm run dev -- -p 3100`
- 해결 2: 관리자 권한 터미널에서 `net stop winnat`, `net start winnat`. 일반 터미널에서 실행하면 `시스템 오류 5`(권한 없음)가 난다.

### 🚀의 글자 수가 2로 나옴

`.length`는 UTF-16 칸 수를 센다. `[...text].length`로 바꿨다. (3-1 참고)

### `useEffect`가 한 번만 실행되지 않음

의존성 배열에 인코더 상태를 넣었더니, 인코더를 받아와 상태가 바뀌면서 effect가 한 번 더 실행됐다. 마운트할 때 한 번만 실행하려면 의존성 배열을 `[]`로 비워야 한다. 개발 모드에서 로그가 두 번 찍히는 것은 StrictMode 때문이라 정상이다.

### `set` 직후에 찍은 상태가 `null`

`setToken(tokenizer)` 바로 다음 줄에서 `console.log(token)`을 찍으면 `null`이 나온다. `set`은 다음 렌더링에 반영되기 때문에, 같은 함수 안의 상태 변수는 아직 이전 값이다. 방금 받은 값을 확인하려면 지역 변수(`tokenizer`)를 찍어야 한다.

### `if` 블록 안에서 선언한 변수를 밖에서 못 씀

```tsx
if (token) { const tokenArr = tokenize(token, inputState); }
// 여기서 tokenArr 사용 불가
```

`const`와 `let`은 블록 스코프라서 `{ }` 밖에서는 보이지 않는다.

### `let tokenArr;`에서 타입 에러

```
TS2454: Variable 'tokenArr' is used before being assigned.
```

인코더가 `null`이면 `if`가 실행되지 않으니, TypeScript는 값이 한 번도 들어가지 않았을 수 있다고 판단한다. 선언할 때 빈 배열을 초기값으로 넣고 타입을 `TokenPiece[]`로 명시해서 해결했다.

### 샘플 버튼이 다음으로 넘어가지 않음

처음에는 순번을 컴포넌트 안의 일반 변수(`let inputIndex = 0`)로 두고 `inputIndex++`를 했다. 클릭하면 `setInputState`로 다시 렌더링되고, 함수가 처음부터 다시 실행되면서 `inputIndex`가 다시 0이 된다. 렌더링이 일어나도 값을 기억하려면 상태로 만들어야 한다.

---

## 기억할 것

- 상태는 최소로 둔다. 다른 값에서 계산할 수 있으면 렌더링 중에 계산한다.
- 컴포넌트 함수는 렌더링마다 처음부터 다시 실행된다. 일반 변수는 매번 초기화되고, 기억해야 하는 값은 상태에 둔다.
- `set` 직후의 상태 변수는 이전 값이다. 다음 값을 써야 하면 변수에 먼저 계산해 두거나 `prev => ...` 형태를 쓴다.
- `useEffect` 의존성 배열에 그 effect가 바꾸는 상태를 넣으면 다시 실행된다.
- Tailwind 클래스는 완성된 문자열로 적는다.
- 글자 수를 셀 때는 UTF-16 칸, 코드 포인트, 그래핌 중 어떤 기준인지 정하고, 화면 라벨도 그 기준에 맞춘다.
- 눈에 보이지 않는 문자(ZWJ, `U+200B`, BOM 등)도 바이트와 토큰을 차지한다.

---

## 남은 정리

동작에는 문제가 없지만 손볼 곳이다.

- `useEffect` 안에서 두 인코더를 `await`로 하나씩 기다린 뒤 `Promise.all`을 하고 있다. `await`가 이미 끝난 값을 넘기는 셈이라 동시에 불러오지 못한다. `Promise.all`에 `getTokenizer(...)` Promise를 바로 넘겨야 한다.
- `ChangeEvent`, `TokenPiece`, `Tiktoken`은 타입으로만 쓰므로 `import type`으로 가져오는 것이 의도에 맞다. 특히 `Tiktoken`은 1일차에 사전이 번들에 들어가지 않도록 `js-tiktoken/lite`에서 가져왔는데, 지금 `page.tsx`에서는 기본 경로 `js-tiktoken`에서 가져오고 있다.
- o200k와 cl100k 칩 영역 코드가 똑같이 두 번 있다. `TokenChips` 같은 컴포넌트로 빼면 한 곳만 고치면 된다.

---

## 다음 할 일

4단계에서는 Gemini `countTokens`를 서버 라우트로 붙인다. API Key가 브라우저로 나가면 안 되기 때문에 Route Handler를 거친다. 화면에는 로컬에서 즉시 계산하는 tiktoken 숫자와 서버에서 받아오는 Gemini 숫자가 함께 표시된다. 두 숫자가 왜 다른지, 그리고 무료 한도 안에서 언제 API를 호출할지(입력할 때마다, debounce, 버튼)를 정해야 한다.
