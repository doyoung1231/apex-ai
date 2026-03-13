"use client";

import { useEffect } from "react";
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import AssetCard from "@/components/ui/AssetCard";
import GaugeBar  from "@/components/ui/GaugeBar";
import AITextBox from "@/components/ui/AITextBox";
import { useStreamAnalysis }                        from "@/hooks/useStreamAnalysis";
import { useMarketOverview, useSparkline, useMacroData } from "@/hooks/useMarketData";
import { useAppStore } from "@/store";
import type { Asset }  from "@/types";
import { fmtPrice }    from "@/utils/formatters";

export default function Dashboard({ onSelectAsset }: { onSelectAsset: (a: Asset) => void }) {
  const { selectedAsset } = useAppStore();
  const { data: mktData,   loading: mktLoading }    = useMarketOverview();
  const { data: nasdaqData, loading: nasdaqLoading } = useSparkline("QQQ");
  const { data: macroData }                          = useMacroData();
  const { text, loading, run, reset }                = useStreamAnalysis();

  const assets: Asset[] = mktData
    ? [...(mktData.stocks ?? []), ...(mktData.cryptos ?? [])]
    : [];

  const nasdaqChart = (nasdaqData?.data ?? []).map((v, i) => ({ t: `${i + 1}일`, v }));

  // 실제 데이터 로드 후 AI 분석 실행
  useEffect(() => {
    if (assets.length === 0) return;
    const summary = assets
      .map(a => `${a.ticker}: $${fmtPrice(a.price)} (${a.change >= 0 ? "+" : ""}${a.change?.toFixed(2)}%)`)
      .join(", ");
    run(
      `현재 글로벌 시장 상황을 3–4문장으로 분석해주세요:\n` +
      `${summary}\n` +
      `기준금리: ${macroData?.fedFunds.value ?? "N/A"}%\n` +
      `CPI: ${macroData?.cpi.value ?? "N/A"}\n` +
      `실업률: ${macroData?.unemployment.value ?? "N/A"}%\n` +
      `10년 국채수익률: ${macroData?.treasuryYield.value ?? "N/A"}%\n` +
      `시장 전반의 감성, 단기 방향, 주요 리스크를 간결하게 설명해주세요.`
    );
    return () => reset();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mktData, macroData]);

  return (
    <div style={{ padding: "20px 24px", display: "flex", flexDirection: "column", gap: 16 }}>

      {/* 자산 카드 */}
      <div style={{ background: "var(--bg1)", border: "1px solid var(--line)", borderRadius: 4 }}>
        <div style={{ padding: "12px 16px 8px", borderBottom: "1px solid var(--line)", display: "flex", justifyContent: "space-between" }}>
          <span style={{ fontFamily: "var(--cond)", fontSize: 11, letterSpacing: 2, color: "var(--txt2)", textTransform: "uppercase", fontWeight: 600 }}>글로벌 마켓 오버뷰</span>
          <span style={{ fontFamily: "var(--mono)", fontSize: 10, color: "var(--grn)", display: "flex", alignItems: "center", gap: 5 }}>
            <span className="blink" style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--grn)", display: "inline-block" }} />LIVE
          </span>
        </div>
        <div style={{ padding: 16 }}>
          {mktLoading ? (
            <p style={{ fontFamily: "var(--mono)", fontSize: 12, color: "var(--txt3)", textAlign: "center", padding: 24 }}>시장 데이터 로딩 중…</p>
          ) : assets.length === 0 ? (
            <p style={{ fontFamily: "var(--mono)", fontSize: 12, color: "var(--txt3)", textAlign: "center", padding: 24 }}>데이터 없음 – .env.local의 API 키를 확인해주세요.</p>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(175px, 1fr))", gap: 12 }}>
              {assets.map(a => (
                <AssetCard key={a.id ?? a.ticker} asset={a} onClick={onSelectAsset} selected={selectedAsset?.id === a.id} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* NASDAQ 차트 + 리스크 지표 */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 16 }}>
        <div style={{ background: "var(--bg1)", border: "1px solid var(--line)", borderRadius: 4 }}>
          <div style={{ padding: "12px 16px 8px", borderBottom: "1px solid var(--line)" }}>
            <span style={{ fontFamily: "var(--cond)", fontSize: 11, letterSpacing: 2, color: "var(--txt2)", textTransform: "uppercase", fontWeight: 600 }}>NASDAQ (QQQ) 30일 추이</span>
          </div>
          <div style={{ padding: "16px 8px 8px 0" }}>
            {nasdaqLoading ? (
              <div style={{ height: 160, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--mono)", fontSize: 12, color: "var(--txt3)" }}>차트 로딩 중…</div>
            ) : (
              <ResponsiveContainer width="100%" height={160}>
                <AreaChart data={nasdaqChart} margin={{ top: 4, right: 16, bottom: 4, left: 0 }}>
                  <defs>
                    <linearGradient id="ng" x1="0" y1="0" x2="0" y2="1">
                      <stop key="top"    offset="5%"  stopColor="var(--acc)" stopOpacity={0.25} />
                      <stop key="bottom" offset="95%" stopColor="var(--acc)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" vertical={false} />
                  <XAxis dataKey="t" tick={{ fontSize: 9, fill: "var(--txt3)", fontFamily: "var(--mono)" }} tickLine={false} axisLine={false} interval={7} />
                  <YAxis domain={["auto", "auto"]} tick={{ fontSize: 9, fill: "var(--txt3)", fontFamily: "var(--mono)" }} tickLine={false} axisLine={false} width={65} tickFormatter={v => `$${v.toLocaleString()}`} />
                  <Tooltip
                    contentStyle={{ background: "var(--bg1)", border: "1px solid var(--line2)", fontFamily: "var(--mono)", fontSize: 11 }}
                    formatter={(v: number) => [`$${fmtPrice(v)}`, "가격"]}
                  />
                  <Area type="monotone" dataKey="v" stroke="var(--acc)" strokeWidth={2} fill="url(#ng)" dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div style={{ background: "var(--bg1)", border: "1px solid var(--line)", borderRadius: 4 }}>
          <div style={{ padding: "12px 16px 8px", borderBottom: "1px solid var(--line)" }}>
            <span style={{ fontFamily: "var(--cond)", fontSize: 11, letterSpacing: 2, color: "var(--txt2)", textTransform: "uppercase", fontWeight: 600 }}>거시경제 지표 (FRED)</span>
          </div>
          <div style={{ padding: 16 }}>
            {macroData ? (
              <>
                <GaugeBar label="기준금리" value={macroData.fedFunds.value} max={10} color="#ffd600" />
                <GaugeBar label="CPI" value={parseFloat(macroData.cpi.value.toFixed(1))} max={400} color="#ff3b3b" />
                <GaugeBar label="실업률" value={macroData.unemployment.value} max={15} color="#ffd600" />
                <GaugeBar label="10년 국채" value={macroData.treasuryYield.value} max={10} color="#00e676" />
                <div style={{ marginTop: 8, fontFamily: "var(--mono)", fontSize: 9, color: "var(--txt3)" }}>
                  기준: {macroData.fedFunds.date}
                </div>
              </>
            ) : (
              <p style={{ fontFamily: "var(--mono)", fontSize: 12, color: "var(--txt3)", textAlign: "center", padding: 16 }}>로딩 중…</p>
            )}
          </div>
        </div>
      </div>

      {/* AI 분석 */}
      <div style={{ background: "var(--bg1)", border: "1px solid var(--line)", borderRadius: 4 }}>
        <div style={{ padding: "12px 16px 8px", borderBottom: "1px solid var(--line)", display: "flex", justifyContent: "space-between" }}>
          <span style={{ fontFamily: "var(--cond)", fontSize: 11, letterSpacing: 2, color: "var(--txt2)", textTransform: "uppercase", fontWeight: 600 }}>🤖 AI 시장 분석</span>
          <button onClick={() => { reset(); setTimeout(() => { if (assets.length > 0) { const s = assets.map(a => `${a.ticker}: $${fmtPrice(a.price)}`).join(", "); run(`시장 분석: ${s}`); } }, 50); }}
            style={{ fontFamily: "var(--mono)", fontSize: 10, padding: "4px 10px", background: "transparent", color: "var(--txt2)", border: "1px solid var(--line)", borderRadius: 3, cursor: "pointer" }}>
            ↺ 새로고침
          </button>
        </div>
        <div style={{ padding: 16 }}>
          <AITextBox text={text} loading={loading} />
        </div>
      </div>
    </div>
  );
}
