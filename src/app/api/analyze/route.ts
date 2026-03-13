/**
 * POST /api/analyze
 * Claude AI 스트리밍 분석 엔드포인트
 *
 * Body: { prompt: string, structured?: boolean }
 * Response: text/event-stream (SSE) 또는 JSON
 */

import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const SYSTEM_PROMPT = `당신은 글로벌 금융 시장 전문 AI 분석가입니다.
응답은 항상 한국어로 작성하고, 분석은 간결하고 데이터 중심적으로 제공하세요.
예측은 수치와 확률로 명시하고, 각 주장에 근거를 제시하세요.
⚠️ 면책: 이 분석은 교육 및 시뮬레이션 목적이며, 투자 조언이 아닙니다.`;

export async function POST(req: NextRequest) {
  const { prompt, structured = false } = await req.json();

  if (!prompt) {
    return NextResponse.json({ error: "prompt is required" }, { status: 400 });
  }

  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  // ── 구조화 JSON 응답 (스트리밍 없음) ───────────────────────────────────────
  if (structured) {
    const message = await client.messages.create({
      model: "claude-opus-4-6",
      max_tokens: 1024,
      system:
        SYSTEM_PROMPT +
        `\n\n반드시 다음 JSON 형식으로만 응답하세요 (마크다운 코드블록 없이):
{
  "sentiment": "강세"|"약세"|"중립",
  "confidence": 0.0~1.0,
  "riskLevel": "낮음"|"중간"|"높음",
  "affectedAssets": ["ticker", ...],
  "impactLevel": "high"|"medium"|"low",
  "reasoning": "분석 근거",
  "shortTermDirection": "상승"|"하락"|"횡보",
  "upProbability": 0~100,
  "keyDrivers": ["드라이버1", "드라이버2"],
  "keyRisks": ["리스크1", "리스크2"]
}`,
      messages: [{ role: "user", content: prompt }],
    });

    const block = message.content[0];
    const raw   = block.type === "text" ? block.text : "{}";

    try {
      return NextResponse.json(JSON.parse(raw));
    } catch {
      return NextResponse.json({ reasoning: raw });
    }
  }

  // ── 스트리밍 SSE 응답 ────────────────────────────────────────────────────
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const anthropicStream = await client.messages.stream({
        model: "claude-opus-4-6",
        max_tokens: 1024,
        system: SYSTEM_PROMPT,
        messages: [{ role: "user", content: prompt }],
      });

      for await (const chunk of anthropicStream) {
        if (
          chunk.type === "content_block_delta" &&
          chunk.delta.type === "text_delta"
        ) {
          // SSE 형식: data: <text>\n\n
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ text: chunk.delta.text })}\n\n`)
          );
        }
      }

      controller.enqueue(encoder.encode("data: [DONE]\n\n"));
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type":  "text/event-stream",
      "Cache-Control": "no-cache",
      Connection:      "keep-alive",
    },
  });
}
