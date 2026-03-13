"use client";

import { useState, useEffect } from "react";

const PAGE_LABELS: Record<string, string> = {
  dashboard:  "▣ 대시보드",
  events:     "◎ 이벤트 피드",
  prediction: "◈ 자산 예측",
  simulation: "⬡ 시뮬레이션",
  sentiment:  "◐ 감성 분석",
  watchlist:  "◇ 워치리스트",
};

export default function Topbar({ currentPage }: { currentPage: string }) {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <header style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "10px 24px", background: "var(--bg1)",
      borderBottom: "1px solid var(--line)", position: "sticky", top: 0, zIndex: 10,
    }}>
      <div style={{
        fontFamily: "var(--cond)", fontSize: 18, fontWeight: 700,
        letterSpacing: 2, textTransform: "uppercase",
      }}>
        {PAGE_LABELS[currentPage] ?? currentPage}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <span style={{ fontFamily: "var(--mono)", fontSize: 12, color: "var(--txt2)" }}>
          {time.toLocaleDateString("ko-KR")} {time.toLocaleTimeString("ko-KR")}
        </span>
        <span style={{
          fontFamily: "var(--mono)", fontSize: 10, color: "var(--grn)",
          letterSpacing: 1, display: "flex", alignItems: "center", gap: 5,
        }}>
          <span className="blink" style={{
            width: 6, height: 6, borderRadius: "50%",
            background: "var(--grn)", display: "inline-block",
          }}/>
          LIVE
        </span>
      </div>
    </header>
  );
}
