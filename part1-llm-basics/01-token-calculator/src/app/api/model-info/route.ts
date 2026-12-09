import { requireEnv } from "@/lib/env";
import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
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

    let model_info;
        try {
        model_info = await googlegen_client.models.get({ model: GEMINI_MODEL});
        if (model_info.inputTokenLimit && model_info.outputTokenLimit) return NextResponse.json({ inputTokenLimit:model_info.inputTokenLimit,outputTokenLimit: model_info.outputTokenLimit});
        else return NextResponse.json(
            { error: 'model info undefined' },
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