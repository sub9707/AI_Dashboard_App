import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { requireEnv } from "@/lib/env";

export async function POST(request: NextRequest) {
    let body: unknown;
    try {
        body = await request.json();
    } catch (error) {
        console.error(error);
        return NextResponse.json(
            { error: '잘못된 JSON 형식입니다.' },
            { status: 400 }
        );
    }

    const text = (body as { text?: unknown } | null)?.text;
    if (typeof text !== 'string' || text.trim() === '') {
        return NextResponse.json(
            { error: 'text는 비어 있지 않은 문자열이어야 합니다.' },
            { status: 400 },
        );
    }

    let GEMINI_TOKEN: string;
    let GEMINI_MODEL: string;
    try {
        GEMINI_TOKEN = requireEnv("GEMINI_API_KEY");
        GEMINI_MODEL = requireEnv("GEMINI_MODEL");
    } catch (error) {
        console.error(error);
        return NextResponse.json(
            { error: '서버 설정 오류입니다.' },
            { status: 500 }
        );
    }

    const googlegen_client = new GoogleGenAI({ apiKey: GEMINI_TOKEN });
    let totalToken;
    try {
        totalToken = await googlegen_client.models.countTokens({ model: GEMINI_MODEL, contents: text });
        if (totalToken.totalTokens) return NextResponse.json({ totalToken:totalToken.totalTokens });
        else return NextResponse.json(
            { error: 'totalToken undefined' },
            { status: 500 }
        );
    } catch (error) {
        console.error(error);
        return NextResponse.json(
            { error: '외부 서비스 설정 오류입니다.' },
            { status: 502 }
        );
    }
}
