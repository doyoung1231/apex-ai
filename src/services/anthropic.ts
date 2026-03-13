/**
 * Anthropic Claude API 서비스
 * API 키: .env.local → ANTHROPIC_API_KEY
 *
 * 사용법:
 *   const result = await analyzeMarket(prompt);
 *   await streamAnalysis(prompt, (chunk) => setText(p => p + chunk));
 */

import Anthropic from "@anthropic-ai/sdk";
import type { AIAnalysisResult } from "@/types";

// ── 클라이언트 초기화 ────────────────────────────────────────────────────────
// ANTHROPIC_API_KEY는 서버사이드(API Routes)에서만 사용 가능합니다.
// 절대 클라이언트 컴포넌트에서 직접 호출하지 마세요.
const getClient = () =>
  new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `당신은 글로벌 금융 시장 전문 AI 분석가입니다.
응답은 항상 한국어로 작성하고, 분석은 간결하고 데이터 중심적으로 제공하세요.
예측은 수치와 확률로 명시하고, 각 주장에 근거를 제시하세요.
⚠️ 면책: 이 분석은 교육 및 시뮬레이션 목적이며, 투자 조언이 아닙니다.`;

// ── 일반 분석 (단건 응답) ────────────────────────────────────────────────────
export async function analyzeMarket(prompt: string): Promise<string> {
  const client = getClient();
  const message = await client.messages.create({
    model: "claude-opus-4-6",
    max_tokens: 1024,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: prompt }],
  });
  const block = message.content[0];
  return block.type === "text" ? block.text : "";
}

// ── 구조화된 AI 분석 결과 파싱 ──────────────────────────────────────────────
export async function getStructuredAnalysis(
  prompt: string
): Promise<AIAnalysisResult> {
  const client = getClient();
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
  const raw = block.type === "text" ? block.text : "{}";

  try {
    return JSON.parse(raw) as AIAnalysisResult;
  } catch {
    // JSON 파싱 실패 시 기본값 반환
    return {
      sentiment: "중립",
      confidence: 0.5,
      riskLevel: "중간",
      affectedAssets: [],
      impactLevel: "medium",
      reasoning: raw,
    };
  }
}

// ── 스트리밍 분석 ────────────────────────────────────────────────────────────
// Next.js API Route에서 ReadableStream으로 클라이언트에 전달합니다.
export async function streamAnalysis(
  prompt: string,
  onChunk: (text: string) => void
): Promise<string> {
  const client = getClient();
  let fullText = "";

  const stream = await client.messages.stream({
    model: "claude-opus-4-6",
    max_tokens: 1024,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: prompt }],
  });

  for await (const chunk of stream) {
    if (
      chunk.type === "content_block_delta" &&
      chunk.delta.type === "text_delta"
    ) {
      onChunk(chunk.delta.text);
      fullText += chunk.delta.text;
    }
  }

  return fullText;
}
