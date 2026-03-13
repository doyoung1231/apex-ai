"use client";

import { useState, useEffect } from "react";
import { AreaChart, Area, ResponsiveContainer, CartesianGrid, Tooltip, YAxis, XAxis } from "recharts";
import AITextBox from "@/components/ui/AITextBox";
import { useStreamAnalysis } from "@/hooks/useStreamAnalysis";
import { useAssetDetail }    from "@/hooks/useMarketData";
import { fmtPrice }          from "@/utils/formatters";
import type { Asset }        from "@/types";

const TIMEFRAMES = ["24H", "7D", "30D"];

interface Props {
  asset:         Asset | null;
  onSelectAsset: (a: Asset) => void;
}

function DetailChart({ symbol, isCrypto, tf }: { symbol: string; isCrypto: boolean; tf: string }) {
  const { data, loading } = useAssetDetail(symbol, isCrypto);

  const chartData = (data?.sparkline ?? []).map((v, i) => ({
    t: tf === "24H" ? `${i}시` : `${i + 1}일`,
    v,
  }));

  if (loading) return (
    <div style={{ height: 160, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--mono)", fontSize: 12, color: "var(--txt3)" }}>
      차트 로딩 중…
    </div>
  );

  const isUp = chartData.length > 1 && chartData[chartData.length - 1].v >= chartData[0].v;

  return (
    <ResponsiveContainer width="100%" height={160}>
      <AreaChart data={chartData} margin={{ top: 8, right: 8, bottom: 8, left: 0 }}>
        <defs>
          <linearGradient id="pg" x1="0" y1="0" x2="0" y2="1">
            <stop key="top"    offset="5%"  stopColor={isUp ? "var(--grn)" : "var(--red)"} stopOpacity={0.3} />
            <stop key="bottom" offset="95%" stopColor={isUp ? "var(--grn)" : "var(--red)"} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" vertical={false} />
        <XAxis dataKey="t" tick={{ fontSize: 9, fill: "var(--txt3)", fontFamily: "var(--mono)" }} tickLine={false} axisLine={false} interval={4} />
        <YAxis domain={["auto", "auto"]} hide />
        <Tooltip
          contentStyle={{ background: "var(--bg1)", border: "1px solid var(--line2)", fontFamily: "var(--mono)", fontSize: 11 }}
          formatter={(v: number) => [`$${fmtPrice(v)}`, "가격"]}
          labelFormatter={label => `${label}`}
        />
        <Area type="monotone" dataKey="v" stroke={isUp ? "var(--grn)" : "var(--red)"} strokeWidth={2} fill="url(#pg)" dot={false} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export default function Prediction({ asset, onSelectAsset }: Props) {
  const [tf, setTf] = useState("30D");
  const { text, loading, run, reset } = useStreamAnalysis();
  const isCrypto = asset?.type === "crypto";
  const { data: detail } = useAssetDetail(asset?.ticker ?? "", isCrypto);

  const upProb   = asset ? (asset.change >= 0 ? 58 + Math.abs(asset.change) : 42 - Math.abs(asset.change)) : 50;
  const downProb = 100 - Math.min(Math.max(upProb, 20), 80);
  const upProbClamped = Math.min(Math.max(upProb, 20), 80);

  // 52주 고/저가 근사 (스파크라인 기반)
  const sparkPrices = detail?.sparkline ?? [];
  const high52  = sparkPrices.length ? Math.max(...sparkPrices) : asset ? asset.price * 1.3 : 0;
  const low52   = sparkPrices.length ? Math.min(...sparkPrices) : asset ? asset.price * 0.7 : 0;

  const analyze = () => {
    if (!asset) return;
    reset();
    const recentNews = detail?.news?.slice(0, 3).map(n => `- ${n.headline}`).join("\n") ?? "뉴스 없음";
    setTimeout(() => run(
      `자산 예측 분석:\n` +
      `자산: ${asset.name} (${asset.ticker})\n` +
      `현재가: $${fmtPrice(asset.price)}\n` +
      `24h 변동: ${asset.change >= 0 ? "+" : ""}${asset.change?.toFixed(2)}%\n` +
      `52주 고가: $${fmtPrice(high52)}\n` +
      `52주 저가: $${fmtPrice(low52)}\n` +
      `기간: ${tf}\n\n` +
      `최근 뉴스:\n${recentNews}\n\n` +
      `다음 형식으로 분석:\n` +
      `1. 방향성 (상승/하락) + 확률\n` +
      `2. 주요 드라이버 2가지\n` +
      `3. 핵심 리스크 2가지\n` +
      `4. 목표가 / 손절가\n` +
      `5. 요약 (2문장)`
    ), 50);
  };

  return (
    <div style={{ padding: "20px 24px", display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ background: "var(--bg1)", border: "1px solid var(--line)", borderRadius: 4 }}>
        <div style={{ padding: "12px 16px 8px", borderBottom: "1px solid var(--line)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontFamily: "var(--cond)", fontSize: 11, letterSpacing: 2, color: "var(--txt2)", textTransform: "uppercase", fontWeight: 600 }}>자산 예측</span>
          <div style={{ display: "flex", gap: 4 }}>
            {TIMEFRAMES.map(t => (
              <button key={t} onClick={() => setTf(t)} style={{
                fontFamily: "var(--mono)", fontSize: 10, padding: "5px 12px", borderRadius: 2, cursor: "pointer",
                border: "1px solid var(--line)", textTransform: "uppercase",
                background: tf === t ? "var(--acc)" : "transparent",
                color:      tf === t ? "var(--bg)"  : "var(--txt2)",
                fontWeight: tf === t ? 600 : 400,
              }}>{t}</button>
            ))}
          </div>
        </div>
        <div style={{ padding: 16 }}>
          {!asset ? (
            <p style={{ fontFamily: "var(--mono)", fontSize: 12, color: "var(--txt3)", textAlign: "center", padding: 24 }}>
              대시보드에서 자산 카드를 클릭하여 선택하세요.
            </p>
          ) : (
            <>
              <div style={{ display: "flex", gap: 16, alignItems: "flex-start", flexWrap: "wrap" }}>
                {/* 좌측 정보 */}
                <div style={{ flex: "0 0 200px" }}>
                  <div style={{ fontFamily: "var(--cond)", fontSize: 24, fontWeight: 700 }}>{asset.name}</div>
                  <div style={{ fontFamily: "var(--mono)", fontSize: 13, color: "var(--txt2)", marginTop: 2 }}>
                    {asset.ticker} · ${fmtPrice(asset.price)}
                  </div>
                  <div style={{ fontFamily: "var(--mono)", fontSize: 12, color: asset.change >= 0 ? "var(--grn)" : "var(--red)", marginTop: 4 }}>
                    {asset.change >= 0 ? "▲" : "▼"} {Math.abs(asset.change ?? 0).toFixed(2)}%
                  </div>
                  <div style={{ marginTop: 16 }}>
                    {([["▲ 상승", upProbClamped, "var(--grn)"], ["▼ 하락", downProb, "var(--red)"]] as [string, number, string][]).map(([label, prob, color]) => (
                      <div key={label}>
                        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "var(--mono)", fontSize: 11 }}>
                          <span style={{ color }}>{label}</span>
                          <span style={{ color }}>{prob.toFixed(0)}%</span>
                        </div>
                        <div style={{ height: 8, borderRadius: 4, background: "var(--bg3)", overflow: "hidden", margin: "6px 0" }}>
                          <div style={{ width: `${prob}%`, height: "100%", borderRadius: 4, background: color, transition: "width 1s ease" }} />
                        </div>
                      </div>
                    ))}
                  </div>
                  <button onClick={analyze} disabled={loading} style={{
                    marginTop: 12, fontFamily: "var(--mono)", fontSize: 11, padding: "8px 16px",
                    borderRadius: 3, border: "none", cursor: loading ? "not-allowed" : "pointer",
                    background: loading ? "var(--bg3)" : "var(--acc)",
                    color: loading ? "var(--txt3)" : "var(--bg)", fontWeight: 600, textTransform: "uppercase",
                  }}>
                    {loading ? "분석 중..." : "🤖 AI 예측 실행"}
                  </button>
                </div>

                {/* 우측 차트 */}
                <div style={{ flex: 1, minWidth: 200 }}>
                  <DetailChart symbol={asset.ticker} isCrypto={isCrypto} tf={tf} />
                </div>
              </div>

              {/* AI 분석 결과 */}
              {(text || loading) && (
                <div style={{ marginTop: 16 }}>
                  <div style={{ fontFamily: "var(--mono)", fontSize: 10, color: "var(--txt3)", marginBottom: 6, textTransform: "uppercase", letterSpacing: 1 }}>AI 분석 결과</div>
                  <AITextBox text={text} loading={loading} />
                </div>
              )}

              {/* 핵심 지표 / AI 신호 / 리스크 */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginTop: 16 }}>
                {/* 핵심 지표 - 실제 데이터 */}
                <div style={{ background: "var(--bg2)", border: "1px solid var(--line)", borderRadius: 4, padding: 14 }}>
                  <div style={{ fontFamily: "var(--mono)", fontSize: 10, color: "var(--txt3)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>핵심 지표</div>
                  {([
                    ["현재가",    `$${fmtPrice(asset.price)}`,  "var(--txt)"],
                    ["24h 변동",  `${asset.change >= 0 ? "+" : ""}${asset.change?.toFixed(2)}%`, asset.change >= 0 ? "var(--grn)" : "var(--red)"],
                    ["30일 고가", `$${fmtPrice(high52)}`,       "var(--grn)"],
                    ["30일 저가", `$${fmtPrice(low52)}`,        "var(--red)"],
                  ] as [string, string, string][]).map(([k, v, c], i) => (
                    <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid var(--line)" }}>
                      <span style={{ fontFamily: "var(--mono)", fontSize: 10, color: "var(--txt2)" }}>{k}</span>
                      <span style={{ fontFamily: "var(--mono)", fontSize: 11, color: c, fontWeight: 500 }}>{v}</span>
                    </div>
                  ))}
                </div>

                {/* AI 트레이딩 신호 */}
                <div style={{ background: "var(--bg2)", border: "1px solid var(--line)", borderRadius: 4, padding: 14 }}>
                  <div style={{ fontFamily: "var(--mono)", fontSize: 10, color: "var(--txt3)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>AI 트레이딩 신호</div>
                  {([
                    ["단기 신호",  upProbClamped > 55 ? "매수" : upProbClamped < 45 ? "매도" : "중립", upProbClamped > 55 ? "var(--grn)" : upProbClamped < 45 ? "var(--red)" : "var(--yel)"],
                    ["추세",       asset.change >= 0 ? "상승" : "하락",   asset.change >= 0 ? "var(--grn)" : "var(--red)"],
                    ["변동성",     asset.type === "crypto" ? "높음" : "중간", asset.type === "crypto" ? "var(--red)" : "var(--yel)"],
                    ["자산 유형",  asset.type === "crypto" ? "암호화폐" : asset.type === "index" ? "지수" : "주식", "var(--acc)"],
                  ] as [string, string, string][]).map(([k, v, c], i) => (
                    <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid var(--line)" }}>
                      <span style={{ fontFamily: "var(--mono)", fontSize: 10, color: "var(--txt2)" }}>{k}</span>
                      <span style={{ fontFamily: "var(--mono)", fontSize: 11, color: c, fontWeight: 600 }}>{v}</span>
                    </div>
                  ))}
                </div>

                {/* 최근 관련 뉴스 */}
                <div style={{ background: "var(--bg2)", border: "1px solid var(--line)", borderRadius: 4, padding: 14 }}>
                  <div style={{ fontFamily: "var(--mono)", fontSize: 10, color: "var(--txt3)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>최근 관련 뉴스</div>
                  {detail?.news?.slice(0, 3).map((n, i) => (
                    <a key={i} href={n.url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
                      <div style={{ padding: "6px 0", borderBottom: "1px solid var(--line)", cursor: "pointer" }}>
                        <div style={{ fontFamily: "var(--sans)", fontSize: 11, color: "var(--txt)", lineHeight: 1.4, marginBottom: 2 }}>
                          {n.headline.slice(0, 60)}…
                        </div>
                        <div style={{ fontFamily: "var(--mono)", fontSize: 9, color: "var(--txt3)" }}>{n.source}</div>
                      </div>
                    </a>
                  )) ?? (
                    <p style={{ fontFamily: "var(--mono)", fontSize: 11, color: "var(--txt3)" }}>뉴스 로딩 중…</p>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
