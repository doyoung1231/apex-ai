"use client";

import { LineChart, Line, ResponsiveContainer } from "recharts";
import AITextBox from "@/components/ui/AITextBox";
import { useStreamAnalysis } from "@/hooks/useStreamAnalysis";
import { useMarketOverview } from "@/hooks/useMarketData";
import { fmtPrice } from "@/utils/formatters";

export default function Watchlist() {
  const { data, loading } = useMarketOverview();
  const { text, loading: aiLoading, run, reset } = useStreamAnalysis();

  const allAssets = data ? [...(data.stocks ?? []), ...(data.cryptos ?? [])] : [];

  const analyzeAll = () => {
    if (!allAssets.length) return;
    reset();
    setTimeout(() => run(
      `워치리스트 종합 분석:\n` +
      allAssets.map(a => `- ${a.name}(${a.ticker}): $${fmtPrice(a.price)}, ${a.change >= 0 ? "+" : ""}${a.change?.toFixed(2)}%`).join("\n") +
      `\n\n각 자산의 단기 전망 한 줄 요약 + 가장 주목할 자산 1개와 이유 추천`
    ), 50);
  };

  return (
    <div style={{ padding: "20px 24px", display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ background: "var(--bg1)", border: "1px solid var(--line)", borderRadius: 4 }}>
        <div style={{ padding: "12px 16px 8px", borderBottom: "1px solid var(--line)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontFamily: "var(--cond)", fontSize: 11, letterSpacing: 2, color: "var(--txt2)", textTransform: "uppercase", fontWeight: 600 }}>📋 워치리스트 (실시간)</span>
          <button onClick={analyzeAll} disabled={aiLoading || !allAssets.length} style={{
            fontFamily: "var(--mono)", fontSize: 10, padding: "6px 14px", borderRadius: 3, border: "none", textTransform: "uppercase",
            background: aiLoading || !allAssets.length ? "var(--bg3)" : "var(--acc)",
            color: aiLoading || !allAssets.length ? "var(--txt3)" : "var(--bg)",
            fontWeight: 600, cursor: aiLoading || !allAssets.length ? "not-allowed" : "pointer",
          }}>
            {aiLoading ? "분석 중..." : "🤖 전체 AI 분석"}
          </button>
        </div>
        <div style={{ padding: 16 }}>
          {loading && <p style={{ fontFamily: "var(--mono)", fontSize: 12, color: "var(--txt3)", textAlign: "center", padding: 24 }}>로딩 중…</p>}
          {!loading && allAssets.map(a => {
            const isUp = (a.change ?? 0) >= 0;
            const spark = (a.sparkline ?? []).map((v: number, i: number) => ({ v, i }));
            return (
              <div key={a.ticker} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid var(--line)" }}>
                <div style={{ width: 130 }}>
                  <div style={{ fontFamily: "var(--cond)", fontSize: 14, fontWeight: 600 }}>{a.name}</div>
                  <div style={{ fontFamily: "var(--mono)", fontSize: 10, color: "var(--txt3)" }}>{a.ticker} · {a.type}</div>
                </div>
                <div style={{ width: 100, height: 36 }}>
                  {spark.length > 1 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={spark} margin={{ top: 2, right: 0, bottom: 2, left: 0 }}>
                        <Line type="monotone" dataKey="v" stroke={isUp ? "var(--grn)" : "var(--red)"} strokeWidth={1.5} dot={false} isAnimationActive={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  ) : (
                    <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--mono)", fontSize: 9, color: "var(--txt3)" }}>차트없음</div>
                  )}
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontFamily: "var(--mono)", fontSize: 14, fontWeight: 500 }}>${fmtPrice(a.price)}</div>
                  <div style={{ fontFamily: "var(--mono)", fontSize: 11, color: isUp ? "var(--grn)" : "var(--red)" }}>
                    {isUp ? "▲" : "▼"} {Math.abs(a.change ?? 0).toFixed(2)}%
                  </div>
                </div>
                <div style={{
                  padding: "3px 10px", borderRadius: 2, fontFamily: "var(--mono)", fontSize: 10,
                  background: isUp ? "#00e67615" : "#ff3b3b15",
                  border: `1px solid ${isUp ? "#00e67630" : "#ff3b3b30"}`,
                  color: isUp ? "var(--grn)" : "var(--red)",
                }}>
                  {isUp ? "강세" : "약세"}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {(text || aiLoading) && (
        <div style={{ background: "var(--bg1)", border: "1px solid var(--line)", borderRadius: 4 }}>
          <div style={{ padding: "12px 16px 8px", borderBottom: "1px solid var(--line)" }}>
            <span style={{ fontFamily: "var(--cond)", fontSize: 11, letterSpacing: 2, color: "var(--txt2)", textTransform: "uppercase", fontWeight: 600 }}>🤖 AI 분석 결과</span>
          </div>
          <div style={{ padding: 16 }}><AITextBox text={text} loading={aiLoading} /></div>
        </div>
      )}
    </div>
  );
}
