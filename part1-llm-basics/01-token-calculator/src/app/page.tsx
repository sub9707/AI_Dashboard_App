"use client";
import { ChangeEvent } from 'react';
import { useEffect, useState } from "react";
import { getTextLength, getTokenizer, tokenize, TokenPiece, utf8Bytes } from "@/lib/tokenizer";
import { Tiktoken } from 'js-tiktoken';

const TOKEN_COLORS = [
  "bg-red-200",
  "bg-orange-200",
  "bg-amber-200",
  "bg-lime-200",
  "bg-emerald-200",
  "bg-cyan-200",
  "bg-blue-200",
  "bg-violet-200",
  "bg-pink-200",
];

const SAMPLES = [
  "hello world",
  "안녕하세요",
  "토큰은 글자가 아닙니다",
  "🚀",
  '{"name": "kim", "age": 30}',
];

type ModelInfo = {
  inputTokenLimit: number;
  outputTokenLimit: number;
}

export default function Home() {
  const [inputState, setInputState] = useState<string>('');
  // APP STATE
  const [geminiResult, setGeminiResult] = useState<{ tokens: number; text: string } | null>(null);
  const [inputIndex, setInputIndex] = useState<number>(0);
  const [token_o200k, setToken_o200k] = useState<Tiktoken | null>(null);
  const [token_cl100k, setToken_cl100k] = useState<Tiktoken | null>(null);
  const [modelInfo, setModelInfo] = useState<ModelInfo|null>(null);
  const [reserve, setReserve] = useState<number>(1024);

  // UI STATE
  const [isGEMINILoading, setIsGEMINILoading] = useState<boolean>(false);
  const [errorState, setErrorState] = useState<string>('');

  let tokenArr_o200k: TokenPiece[] = [];
  let tokenArr_cl100k: TokenPiece[] = [];
  if (token_o200k) { tokenArr_o200k = tokenize(token_o200k, inputState); }
  if (token_cl100k) { tokenArr_cl100k = tokenize(token_cl100k, inputState); }

  // 센 뒤에 입력이 바뀌었으면 낡은 값
  const isGeminiStale = geminiResult !== null && geminiResult.text !== inputState;

  // 입력 토큰 수: 낡지 않은 Gemini 값이 있으면 그걸, 없으면 o200k 추정치
  const useGemini = geminiResult !== null && !isGeminiStale;
  const inputTokens = useGemini ? geminiResult.tokens : tokenArr_o200k.length;

  // 사용률 % = (입력 + 출력 예약) / 입력 한도
  const usage = modelInfo ? (inputTokens + reserve) / modelInfo.inputTokenLimit * 100 : 0;
  const isOver = usage > 100;

  // 막대 폭: 각각 한도 대비 %, 합이 100을 넘지 않게
  const limit = modelInfo?.inputTokenLimit ?? 0;
  const inputPct = limit ? Math.min(inputTokens / limit * 100, 100) : 0;
  const reservePct = limit ? Math.min(reserve / limit * 100, 100 - inputPct) : 0;

  const inputChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    setInputState(e.target.value);
  }

  // 출력 예약: 0 ~ 출력 한도 사이로 자른다
  const handleReserve = (e: ChangeEvent<HTMLInputElement>) => {
    const max = modelInfo?.outputTokenLimit ?? Infinity;
    setReserve(Math.min(Math.max(Number(e.target.value), 0), max));
  }

  const inputSamples = () => {
    setInputState(SAMPLES[inputIndex % SAMPLES.length]);
    setInputIndex((prev) => prev + 1);
  }

  const geminiCountToken = async () => {
    const text = inputState; // 응답을 기다리는 동안 입력이 바뀌어도 보낸 텍스트를 기억
    try {
      setIsGEMINILoading(true);
      setErrorState('');
      const res = await fetch('/api/count-tokens', {
        method: 'POST',
        headers: { "Content-type": 'application/json' },
        body: JSON.stringify({ text })
      });
      const data = await res.json();
      if (res.ok == false) {
        setErrorState(data.error);
        return
      }
      setGeminiResult({ tokens: data.totalToken, text });
    } catch (error) {
      console.error(error);
      setErrorState(String(error));
    } finally {
      setIsGEMINILoading(false);
    }
  }

  // 토크나이저 호출
  useEffect(() => {
    const run = async () => {
      const tokenizer_o200k = await getTokenizer("o200k_base");
      const tokenizer_cl100k = await getTokenizer("cl100k_base");
      Promise.all([tokenizer_o200k, tokenizer_cl100k])
        .then((results) => {
          setToken_o200k(results[0]);
          setToken_cl100k(results[1]);
        }).catch((error) => {
          console.error(error);
        })
    }
    run().catch(console.error);

  }, []);

  // 모델 정보 fetch
  useEffect(() => {
    const run = async () => {
      try {
        setErrorState('');
        const res = await fetch('/api/model-info', {
          method: 'GET'
        });
        const data = await res.json();
        if (!res.ok) {
          setErrorState(data.error);
          return;
        }
        setModelInfo({inputTokenLimit:data.inputTokenLimit ,outputTokenLimit:data.outputTokenLimit})
      } catch (error) {
        console.error(error);
        setErrorState(String(error));
      }
    }
    run();
  }, []);

  return <main className='mx-auto w-full max-w-3xl px-4 py-10 flex flex-col gap-6'>
    <h1 className='text-2xl font-bold'>토큰 계산기</h1>

    {/** 입력 영역 */}
    <section className='flex flex-col gap-2'>
      <div className='flex items-center justify-between'>
        <h2 className='text-sm font-semibold text-gray-500'>입력</h2>
        <div className='flex gap-2'>
          <button
            onClick={inputSamples}
            className='rounded-md border border-gray-300 px-3 py-1 text-sm hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800'
          >
            샘플 입력
          </button>
          <button
            className='rounded-md bg-blue-600 px-3 py-1 text-sm text-white hover:bg-blue-700 disabled:opacity-50'
            onClick={geminiCountToken}
            disabled={isGEMINILoading}
          >
            Gemini로 세기
          </button>
        </div>
      </div>
      <textarea
        value={inputState}
        onChange={inputChange}
        rows={4}
        placeholder='텍스트를 입력하세요'
        className='w-full rounded-lg border border-gray-300 bg-transparent p-3 outline-none focus:border-blue-500 dark:border-gray-700'
      ></textarea>
    </section>

    {/** 숫자 출력 영역 */}
    <section className='grid grid-cols-2 sm:grid-cols-5 gap-3'>
      {[
        ['글자 수', getTextLength(inputState)],
        ['바이트 수', utf8Bytes(inputState)],
        ['o200k 토큰', token_o200k ? tokenArr_o200k.length : '…'],
        ['cl100k 토큰', token_cl100k ? tokenArr_cl100k.length : '…'],
      ].map(([label, value]) => (
        <div key={label} className='rounded-lg border border-gray-200 p-3 dark:border-gray-800'>
          <p className='text-xs text-gray-500'>{label}</p>
          <p className='text-2xl font-semibold tabular-nums'>{value}</p>
        </div>
      ))}
      {/* Gemini 카드 */}
      <div className='rounded-lg border border-blue-300 p-3 dark:border-blue-800'>
        <p className='text-xs text-blue-600 dark:text-blue-400'>Gemini 토큰</p>
        <p className={`text-2xl font-semibold tabular-nums ${isGEMINILoading ? 'animate-pulse text-gray-400' : isGeminiStale ? 'text-gray-400 line-through' : ''}`}>
          {isGEMINILoading ? '…' : (geminiResult?.tokens ?? '—')}
        </p>
        {isGeminiStale && !isGEMINILoading && (
          <p className='text-xs text-gray-500'>입력이 바뀌었습니다. 다시 세세요</p>
        )}
      </div>
    </section>

    {/* 에러 메시지 */}
    {
      errorState && <p className='text-sm text-red-600'>{errorState}</p>
    }
    {/** Context Window 영역 */}
    <section className='flex flex-col gap-3 rounded-lg border border-gray-200 p-4 dark:border-gray-800'>
      <div className='flex items-center justify-between'>
        <h2 className='text-sm font-semibold text-gray-500'>Context Window</h2>
        <p className='text-xs text-gray-500 tabular-nums'>입력 한도 {modelInfo ? modelInfo.inputTokenLimit : '-'} · 출력 한도 {modelInfo ? modelInfo.outputTokenLimit : '-'}</p>
      </div>

      {/* 출력 예약 */}
      <label className='flex items-center gap-3 text-sm'>
        <span className='shrink-0 text-gray-500'>출력 예약</span>
        <input type='range' min={0} value={reserve} onChange={handleReserve} max={modelInfo?.outputTokenLimit} className='w-full accent-violet-500' />
        <input
          type='number'
          min={0}
          value={reserve}
          onChange={handleReserve}
          max={modelInfo?.outputTokenLimit}
          className='w-24 rounded-md border border-gray-300 bg-transparent px-2 py-1 text-right tabular-nums dark:border-gray-700'
        />
      </label>

      {/* 사용률 막대: 입력 + 출력 예약 */}
      <div className='flex h-4 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800'>
        <div className='h-full bg-blue-500' style={{ width: `${inputPct}%` }} />
        <div className='h-full bg-violet-400' style={{ width: `${reservePct}%` }} />
      </div>

      <div className='flex items-center justify-between text-xs text-gray-500'>
        <div className='flex gap-3'>
          {/* 범례: 입력 토큰 수와 출처 */}
          <span className='flex items-center gap-1 tabular-nums'>
            <span className='inline-block size-2 rounded-full bg-blue-500' />입력 {inputTokens}
            <span className='rounded bg-gray-100 px-1 dark:bg-gray-800'>{useGemini ? 'Gemini' : '추정'}</span>
          </span>
          <span className='flex items-center gap-1 tabular-nums'><span className='inline-block size-2 rounded-full bg-violet-400' />출력 예약 {reserve}</span>
        </div>
        {/* 사용률 % */}
        <span className={`tabular-nums ${isOver ? 'text-red-600 font-semibold' : ''}`}>{usage.toFixed(1)} %</span>
      </div>

      {/* 한도 초과 경고 */}
      {isOver && <p className='text-sm text-red-600'>한도를 초과합니다. 입력을 줄이거나 출력 예약을 낮추세요.</p>}
    </section>

    {/** 토큰 칩 영역 */}
    <section className='flex flex-col gap-2'>
      <h2 className='text-sm font-semibold text-gray-500'>o200k_base</h2>
      <div className='flex flex-wrap gap-1 min-h-8 text-gray-900 font-mono text-sm'>
        {tokenArr_o200k.map((tkn, idx) => <span title={String(tkn.id)} key={idx} className={`rounded px-1.5 py-0.5 ${TOKEN_COLORS[idx % TOKEN_COLORS.length]} ${tkn.partial ? "border border-dashed border-gray-700" : ""}`}>{tkn.text.replaceAll(' ', '·').replaceAll('\n', '↵')}</span>)}
      </div>
    </section>
    <section className='flex flex-col gap-2'>
      <h2 className='text-sm font-semibold text-gray-500'>cl100k_base</h2>
      <div className='flex flex-wrap gap-1 min-h-8 text-gray-900 font-mono text-sm'>
        {tokenArr_cl100k.map((tkn, idx) => <span title={String(tkn.id)} key={idx} className={`rounded px-1.5 py-0.5 ${TOKEN_COLORS[idx % TOKEN_COLORS.length]} ${tkn.partial ? "border border-dashed border-gray-700" : ""}`}>{tkn.text.replaceAll(' ', '·').replaceAll('\n', '↵')}</span>)}
      </div>
    </section>
  </main>;
}