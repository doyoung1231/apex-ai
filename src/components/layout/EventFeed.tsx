"use client";

import { useNewsData } from "@/hooks/useMarketData";
import { fmtRelativeTime } from "@/utils/formatters";
import type { NewsItem } from "@/types";

export default function EventFeed() {
  const { data, loading, error, refetch } = useNewsData();
  const news: NewsItem[] = data?.news ?? [];

  return (
    <div style={{ padding: "20px 24px" }}>
      <div style={{ background: "var(--bg1)", border: "1px solid var(--line)", borderRadius: 4 }}>
        <div style={{ padding: "12px 16px 8px", borderBottom: "1px solid var(--line)", display: "flex", justifyContent: "space-between" }}>
          <span style={{ fontFamily: "var(--cond)", fontSize: 11, letterSpacing: 2, color: "var(--txt2)", textTransform: "uppercase", fontWeight: 600 }}>글로벌 이벤트 피드</span>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button onClick={refetch} style={{ fontFamily: "var(--mono)", fontSize: 10, padding: "4px 10px", background: "transparent", color: "var(--txt2)", border: "1px solid var(--line)", borderRadius: 3, cursor: "pointer" }}>↺</button>
            <span style={{ fontFamily: "var(--mono)", fontSize: 10, color: "var(--grn)", display: "flex", alignItems: "center", gap: 5 }}>
              <span className="blink" style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--grn)", display: "inline-block" }} />실시간
            </span>
          </div>
        </div>
        <div style={{ padding: 16 }}>
          {loading && <p style={{ fontFamily: "var(--mono)", fontSize: 12, color: "var(--txt3)", textAlign: "center", padding: 24 }}>뉴스 로딩 중…</p>}
          {error   && <p style={{ fontFamily: "var(--mono)", fontSize: 12, color: "var(--red)", padding: 16 }}>오류: {error}</p>}
          {!loading && news.length === 0 && !error && (
            <p style={{ fontFamily: "var(--mono)", fontSize: 12, color: "var(--txt3)", textAlign: "center", padding: 24 }}>
              .env.local에 NEWS_API_KEY 또는 FINNHUB_API_KEY를 설정해주세요.
            </p>
          )}
          {news.map((n, i) => (
            <div key={n.id} className="fade-up" style={{ padding: "12px 0", borderBottom: i < news.length - 1 ? "1px solid var(--line)" : "none", animationDelay: `${i * 40}ms` }}>
              <a href={n.url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none", color: "inherit" }}>
                <div style={{ fontSize: 13, fontWeight: 500, lineHeight: 1.4, marginBottom: 6 }}>{n.headline}</div>
              </a>
              {n.summary && (
                <div style={{ fontSize: 11, color: "var(--txt2)", lineHeight: 1.5, marginBottom: 6 }}>{n.summary.slice(0, 120)}…</div>
              )}
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <span style={{ fontFamily: "var(--mono)", fontSize: 10, color: "var(--txt3)" }}>{n.source}</span>
                <span style={{ fontFamily: "var(--mono)", fontSize: 10, color: "var(--txt3)" }}>{fmtRelativeTime(n.publishedAt)}</span>
                <span style={{ fontFamily: "var(--mono)", fontSize: 9, padding: "2px 7px", borderRadius: 2, textTransform: "uppercase", background: "var(--bg3)", color: "var(--txt2)", border: "1px solid var(--line)" }}>{n.category}</span>
                <span style={{
                  fontFamily: "var(--mono)", fontSize: 9, padding: "2px 7px", borderRadius: 2, textTransform: "uppercase", fontWeight: 500,
                  background: n.impact === "high" ? "#ff3b3b20" : n.impact === "medium" ? "#ffd60020" : "#00e67620",
                  color:      n.impact === "high" ? "var(--red)"  : n.impact === "medium" ? "var(--yel)"  : "var(--grn)",
                  border:     `1px solid ${n.impact === "high" ? "#ff3b3b40" : n.impact === "medium" ? "#ffd60040" : "#00e67640"}`,
                }}>
                  {n.impact === "high" ? "고위험" : n.impact === "medium" ? "중간" : "낮음"}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
