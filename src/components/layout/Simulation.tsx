"use client";

import { useState } from "react";
import AITextBox from "@/components/ui/AITextBox";
import { useStreamAnalysis } from "@/hooks/useStreamAnalysis";
import { useMarketOverview, useMacroData } from "@/hooks/useMarketData";
import { fmtPrice } from "@/utils/formatters";

const PRESETS = [
  "연준이 기준금리를 0.5% 인상하면?",
  "대만해협에서 군사 충돌이 발생하면?",
  "미국 인플레이션이 5%로 급등하면?",
  "비트코인 ETF 승인이 취소되면?",
  "중국이 반도체 수출을 전면 금지하면?",
  "미국 신용등급이 강등되면?",
];

export default function Simulation() {
  const [scenario, setScenario] = useState("");
  const { text, loading, run, reset } = useStreamAnalysis();
  const { data: mktData }  = useMarketOverview();
  const { data: macroData } = useMacroData();

  const handleRun = () => {
    if (!scenario.trim()) return;
    reset();
    const currentMarket = mktData
      ? [...(mktData.stocks ?? []), ...(mktData.cryptos ?? [])]
          .map(a => `${a.ticker}: $${fmtPrice(a.price)} (${a.change >= 0 ? "+" : ""}${a.change?.toFixed(2)}%)`)
          .join(", ")
      : "데이터 없음";
    setTimeout(() => run(
      `시나리오 시뮬레이션: "${scenario}"\n\n` +
      `현재 시장 상황:\n${currentMarket}\n` +
      `기준금리: ${macroData?.fedFunds.value ?? "N/A"}%\n` +
      `CPI: ${macroData?.cpi.value ?? "N/A"}\n` +
      `10년 국채: ${macroData?.treasuryYield.value ?? "N/A"}%\n\n` +
      `위 현재 데이터를 기반으로 분석:\n` +
      `1. 가장 영향받는 섹터 (상위 3개, 방향성 + 예상 변동폭)\n` +
      `2. 주요 지수 예상 반응 (NASDAQ, S&P500) – 수치 포함\n` +
      `3. 암호화폐 반응 (BTC, ETH)\n` +
      `4. 단기(1주) / 중기(1달) 전망\n` +
      `5. 유사 역사적 사례\n\n` +
      `⚠️ 교육 목적, 투자 조언 아님`
    ), 50);
  };

  return (
    <div style={{ padding: "20px 24px" }}>
      <div style={{ background: "var(--bg1)", border: "1px solid var(--line)", borderRadius: 4 }}>
        <div style={{ padding: "12px 16px 8px", borderBottom: "1px solid var(--line)" }}>
          <span style={{ fontFamily: "var(--cond)", fontSize: 11, letterSpacing: 2, color: "var(--txt2)", textTransform: "uppercase", fontWeight: 600 }}>🔬 시장 시뮬레이션 (실제 데이터 기반)</span>
        </div>
        <div style={{ padding: 16 }}>
          {/* 현재 시장 요약 */}
          {mktData && (
            <div style={{ background: "var(--bg2)", border: "1px solid var(--line)", borderRadius: 3, padding: "10px 14px", marginBottom: 16 }}>
              <div style={{ fontFamily: "var(--mono)", fontSize: 10, color: "var(--txt3)", marginBottom: 6, textTransform: "uppercase", letterSpacing: 1 }}>현재 시장 기준값</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                {[...(mktData.stocks ?? []), ...(mktData.cryptos ?? [])].map(a => (
                  <span key={a.ticker} style={{ fontFamily: "var(--mono)", fontSize: 10, color: (a.change ?? 0) >= 0 ? "var(--grn)" : "var(--red)" }}>
                    {a.ticker} {(a.change ?? 0) >= 0 ? "▲" : "▼"}{Math.abs(a.change ?? 0).toFixed(2)}%
                  </span>
                ))}
                {macroData && (
                  <span style={{ fontFamily: "var(--mono)", fontSize: 10, color: "var(--yel)" }}>
                    금리 {macroData.fedFunds.value}%
                  </span>
                )}
              </div>
            </div>
          )}

          <div style={{ fontFamily: "var(--mono)", fontSize: 10, color: "var(--txt3)", marginBottom: 8, textTransform: "uppercase", letterSpacing: 1 }}>프리셋 시나리오</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 16 }}>
            {PRESETS.map(p => (
              <button key={p} onClick={() => setScenario(p)} style={{
                fontFamily: "var(--mono)", fontSize: 10, padding: "4px 10px",
                background: scenario === p ? "#00c8ff15" : "transparent",
                color: scenario === p ? "var(--acc)" : "var(--txt2)",
                border: `1px solid ${scenario === p ? "var(--acc)" : "var(--line)"}`,
                borderRadius: 3, cursor: "pointer",
              }}>{p}</button>
            ))}
          </div>
          <hr style={{ border: "none", borderTop: "1px solid var(--line)", margin: "12px 0" }} />
          <textarea
            value={scenario}
            onChange={e => setScenario(e.target.value)}
            placeholder="시나리오를 직접 입력하세요. 예: '미국 신용등급이 강등되면 글로벌 시장은?'"
            style={{
              width: "100%", background: "var(--bg2)", border: "1px solid var(--line)", borderRadius: 3,
              padding: "10px 14px", color: "var(--txt)", fontFamily: "var(--mono)", fontSize: 13,
              outline: "none", resize: "vertical", minHeight: 80,
            }}
          />
          <button onClick={handleRun} disabled={loading || !scenario.trim()} style={{
            marginTop: 12, fontFamily: "var(--mono)", fontSize: 11, padding: "8px 16px",
            borderRadius: 3, border: "none", textTransform: "uppercase",
            background: loading || !scenario.trim() ? "var(--bg3)" : "var(--acc)",
            color: loading || !scenario.trim() ? "var(--txt3)" : "var(--bg)",
            fontWeight: 600, cursor: loading || !scenario.trim() ? "not-allowed" : "pointer",
          }}>
            {loading ? "시뮬레이션 실행 중..." : "▶ 시뮬레이션 실행"}
          </button>
          {(text || loading) && <div style={{ marginTop: 16 }}><AITextBox text={text} loading={loading} /></div>}
        </div>
      </div>
    </div>
  );
}
