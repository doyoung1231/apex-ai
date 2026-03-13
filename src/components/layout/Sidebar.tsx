"use client";

import { useMarketOverview } from "@/hooks/useMarketData";

const PAGES = [
  { id: "dashboard",  label: "대시보드",   icon: "▣" },
  { id: "events",     label: "이벤트 피드", icon: "◎" },
  { id: "prediction", label: "자산 예측",  icon: "◈" },
  { id: "simulation", label: "시뮬레이션", icon: "⬡" },
  { id: "sentiment",  label: "감성 분석",  icon: "◐" },
  { id: "watchlist",  label: "워치리스트", icon: "◇" },
];

export default function Sidebar({ currentPage, onNavigate }: { currentPage: string; onNavigate: (p: string) => void }) {
  const { data } = useMarketOverview();

  // 전체 자산 평균 변동률로 글로벌 리스크 계산
  const allAssets = data ? [...(data.stocks ?? []), ...(data.cryptos ?? [])] : [];
  const avgChange = allAssets.length
    ? allAssets.reduce((s, a) => s + Math.abs(a.change ?? 0), 0) / allAssets.length
    : 0;
  const riskLevel = avgChange > 3 ? "HIGH" : avgChange > 1.5 ? "MEDIUM" : "LOW";
  const riskColor = riskLevel === "HIGH" ? "var(--red)" : riskLevel === "MEDIUM" ? "var(--yel)" : "var(--grn)";
  const riskBg    = riskLevel === "HIGH" ? "#ff3b3b18" : riskLevel === "MEDIUM" ? "#ffd60018" : "#00e67618";
  const riskBorder= riskLevel === "HIGH" ? "#ff3b3b44" : riskLevel === "MEDIUM" ? "#ffd60044" : "#00e67644";

  return (
    <aside style={{ width: 200, minWidth: 200, background: "var(--bg1)", borderRight: "1px solid var(--line)", display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "20px 16px 16px", borderBottom: "1px solid var(--line)", fontFamily: "var(--cond)", fontSize: 13, fontWeight: 700, letterSpacing: 3, color: "var(--acc)", textTransform: "uppercase" }}>
        APEX AI
        <span style={{ display: "block", fontSize: 9, letterSpacing: 2, color: "var(--txt3)", marginTop: 2, fontWeight: 400, fontFamily: "var(--mono)" }}>투자 시뮬레이터 v2.0</span>
      </div>
      <nav style={{ padding: "12px 0", flex: 1 }}>
        {PAGES.map(p => (
          <div key={p.id} onClick={() => onNavigate(p.id)} style={{
            display: "flex", alignItems: "center", gap: 10, padding: "9px 16px", cursor: "pointer",
            fontSize: 12, fontWeight: 500, letterSpacing: 0.5, textTransform: "uppercase",
            color: currentPage === p.id ? "var(--acc)" : "var(--txt2)",
            background: currentPage === p.id ? "var(--bg2)" : "transparent",
            borderLeft: `2px solid ${currentPage === p.id ? "var(--acc)" : "transparent"}`,
            transition: "all .2s",
          }}>
            <span style={{ fontSize: 14, width: 18, textAlign: "center" }}>{p.icon}</span>
            {p.label}
          </div>
        ))}
      </nav>
      <div style={{ padding: "12px 16px", borderTop: "1px solid var(--line)" }}>
        <div style={{ fontFamily: "var(--mono)", fontSize: 9, color: "var(--txt3)", marginBottom: 8, textTransform: "uppercase", letterSpacing: 1 }}>글로벌 리스크</div>
        <div className="glow-pulse" style={{
          fontFamily: "var(--mono)", fontSize: 9, letterSpacing: 1, padding: "6px 10px",
          borderRadius: 3, textAlign: "center", textTransform: "uppercase",
          background: riskBg, border: `1px solid ${riskBorder}`, color: riskColor,
        }}>
          {riskLevel}
        </div>
        <div style={{ marginTop: 8, fontFamily: "var(--mono)", fontSize: 8, color: "var(--txt3)", lineHeight: 1.6 }}>
          평균 변동률: {avgChange.toFixed(2)}%
        </div>
        <div style={{ marginTop: 4, fontFamily: "var(--mono)", fontSize: 8, color: "var(--txt3)", lineHeight: 1.6 }}>
          ⚠ 교육·시뮬레이션 목적. 투자 조언 아님.
        </div>
      </div>
    </aside>
  );
}
