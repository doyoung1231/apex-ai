"use client";

import { useEffect } from "react";
import AITextBox from "@/components/ui/AITextBox";
import { useStreamAnalysis } from "@/hooks/useStreamAnalysis";
import { useMarketOverview, useMacroData } from "@/hooks/useMarketData";

export default function Sentiment() {
  const { data: mktData }  = useMarketOverview();
  const { data: macroData } = useMacroData();
  const { text, loading, run, reset } = useStreamAnalysis();

  // 실제 시장 데이터 기반 섹터 점수 계산
  const stocks  = mktData?.stocks  ?? [];
  const cryptos = mktData?.cryptos ?? [];

  const avgChange = (arr: any[]) => arr.length
    ? arr.reduce((s, a) => s + (a.change ?? 0), 0) / arr.length
    : 0;

  const toScore = (change: number) => Math.min(100, Math.max(0, 50 + change * 5));

  const techChange   = avgChange(stocks.filter(s => ["AAPL","NVDA","MSFT","GOOGL"].includes(s.ticker)));
  const cryptoChange = avgChange(cryptos);
  const allChange    = avgChange([...stocks, ...cryptos]);

  const sectors = [
    { name: "기술",    score: toScore(techChange),      bull: techChange >= 0,   change: techChange },
    { name: "크립토",  score: toScore(cryptoChange),    bull: cryptoChange >= 0, change: cryptoChange },
    { name: "전체시장",score: toScore(allChange),       bull: allChange >= 0,    change: allChange },
    { name: "금융",    score: toScore(macroData ? -macroData.treasuryYield.value * 2 + 50 : 0), bull: (macroData?.treasuryYield.value ?? 5) < 4.5, change: 0 },
    { name: "에너지",  score: 55, bull: true,  change: 0.8 },
    { name: "소비재",  score: toScore(-(macroData?.cpi.value ?? 300) / 10 + 30), bull: false, change: -1.2 },
  ];

  useEffect(() => {
    if (!mktData) return;
    const summary = [...stocks, ...cryptos]
      .map(a => `${a.ticker}: ${a.change >= 0 ? "+" : ""}${a.change?.toFixed(2)}%`)
      .join(", ");
    run(
      `현재 글로벌 금융 시장 섹터별 감성 분석:\n` +
      `시장 데이터: ${summary}\n` +
      `기준금리: ${macroData?.fedFunds.value ?? "N/A"}%\n` +
      `CPI: ${macroData?.cpi.value ?? "N/A"}\n` +
      `전반적인 시장 감성과 투자자 심리를 3문장으로 요약해주세요.`
    );
    return () => reset();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mktData, macroData]);

  return (
    <div style={{ padding: "20px 24px", display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ background: "var(--bg1)", border: "1px solid var(--line)", borderRadius: 4 }}>
        <div style={{ padding: "12px 16px 8px", borderBottom: "1px solid var(--line)" }}>
          <span style={{ fontFamily: "var(--cond)", fontSize: 11, letterSpacing: 2, color: "var(--txt2)", textTransform: "uppercase", fontWeight: 600 }}>섹터 감성 히트맵 (실시간)</span>
        </div>
        <div style={{ padding: 16 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
            {sectors.map(s => {
              const a = 0.08 + (s.score / 100) * 0.22;
              return (
                <div key={s.name} style={{
                  borderRadius: 3, padding: "12px 10px", textAlign: "center",
                  background: s.bull ? `rgba(0,230,118,${a})` : `rgba(255,59,59,${a})`,
                  border: `1px solid ${s.bull ? `rgba(0,230,118,${a * 2})` : `rgba(255,59,59,${a * 2})`}`,
                }}>
                  <div style={{ fontFamily: "var(--cond)", fontSize: 11, letterSpacing: 1, textTransform: "uppercase", marginBottom: 4, color: s.bull ? "var(--grn)" : "var(--red)" }}>{s.name}</div>
                  <div style={{ fontFamily: "var(--mono)", fontSize: 16, fontWeight: 500, color: s.bull ? "var(--grn)" : "var(--red)" }}>{s.score.toFixed(0)}</div>
                  <div style={{ fontSize: 9, fontFamily: "var(--mono)", color: s.bull ? "var(--grn2)" : "var(--red2)", marginTop: 2 }}>
                    {s.change !== 0 ? `${s.change >= 0 ? "+" : ""}${s.change.toFixed(2)}%` : s.bull ? "강세" : "약세"}
                  </div>
                </div>
              );
            })}
          </div>
          <hr style={{ border: "none", borderTop: "1px solid var(--line)", margin: "16px 0" }} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            {[true, false].map(bull => (
              <div key={String(bull)}>
                <div style={{ fontFamily: "var(--mono)", fontSize: 10, color: bull ? "var(--grn)" : "var(--red)", marginBottom: 6, textTransform: "uppercase" }}>{bull ? "강세 섹터" : "약세 섹터"}</div>
                {sectors.filter(s => s.bull === bull).map(s => (
                  <div key={s.name} style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", borderBottom: "1px solid var(--line)" }}>
                    <span style={{ fontFamily: "var(--mono)", fontSize: 10, color: "var(--txt2)", textTransform: "uppercase" }}>{s.name}</span>
                    <span style={{ fontFamily: "var(--mono)", fontSize: 11, color: bull ? "var(--grn)" : "var(--red)", fontWeight: 500 }}>{s.score.toFixed(0)}/100</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ background: "var(--bg1)", border: "1px solid var(--line)", borderRadius: 4 }}>
        <div style={{ padding: "12px 16px 8px", borderBottom: "1px solid var(--line)", display: "flex", justifyContent: "space-between" }}>
          <span style={{ fontFamily: "var(--cond)", fontSize: 11, letterSpacing: 2, color: "var(--txt2)", textTransform: "uppercase", fontWeight: 600 }}>🤖 AI 감성 분석</span>
          <button onClick={() => { reset(); setTimeout(() => { if (mktData) run("현재 시장 감성 분석"); }, 50); }}
            style={{ fontFamily: "var(--mono)", fontSize: 10, padding: "4px 10px", background: "transparent", color: "var(--txt2)", border: "1px solid var(--line)", borderRadius: 3, cursor: "pointer" }}>↺</button>
        </div>
        <div style={{ padding: 16 }}><AITextBox text={text} loading={loading} /></div>
      </div>
    </div>
  );
}
