"use client";

import { AreaChart, Area, ResponsiveContainer, YAxis } from "recharts";
import type { Asset } from "@/types";
import { fmtPrice } from "@/utils/formatters";

interface Props {
  asset:    Asset;
  onClick:  (asset: Asset) => void;
  selected: boolean;
}

const TYPE_STYLE: Record<string, { bg: string; color: string; border: string }> = {
  crypto: { bg: "#9c6bff20", color: "var(--pur)", border: "#9c6bff40" },
  index:  { bg: "#00c8ff20", color: "var(--acc)", border: "#00c8ff40" },
  stock:  { bg: "#00e67620", color: "var(--grn)", border: "#00e67640" },
};

export default function AssetCard({ asset, onClick, selected }: Props) {
  const isUp = (asset.change ?? 0) >= 0;
  const ts   = TYPE_STYLE[asset.type] ?? TYPE_STYLE.stock;

  const spark = (asset.sparkline && asset.sparkline.length > 1
    ? asset.sparkline
    : []
  ).map((v, i) => ({ t: i, v, key: i }));

  return (
    <div
      onClick={() => onClick(asset)}
      style={{
        background: selected ? "#00c8ff08" : "var(--bg2)",
        border: `1px solid ${selected ? "var(--acc)" : "var(--line)"}`,
        borderRadius: 4, padding: 14, cursor: "pointer",
        transition: "all .2s", position: "relative", overflow: "hidden",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontFamily: "var(--mono)", fontSize: 11, color: "var(--txt2)", letterSpacing: 1 }}>
            {asset.ticker}
          </div>
          <div style={{ fontFamily: "var(--cond)", fontSize: 13, fontWeight: 600, letterSpacing: 0.5, margin: "2px 0" }}>
            {asset.name}
          </div>
        </div>
        <span style={{
          fontSize: 9, fontFamily: "var(--mono)", padding: "2px 6px", borderRadius: 2,
          background: ts.bg, color: ts.color, border: `1px solid ${ts.border}`, textTransform: "uppercase",
        }}>
          {asset.type}
        </span>
      </div>

      <div style={{ fontFamily: "var(--mono)", fontSize: 18, fontWeight: 500, color: "var(--txt)", margin: "8px 0 2px" }}>
        ${fmtPrice(asset.price)}
      </div>
      <div style={{ fontFamily: "var(--mono)", fontSize: 11, fontWeight: 500, color: isUp ? "var(--grn)" : "var(--red)" }}>
        {isUp ? "▲" : "▼"} {Math.abs(asset.change ?? 0).toFixed(2)}%
      </div>

      <div style={{ marginTop: 10, height: 40 }}>
        {spark.length > 1 ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={spark} margin={{ top: 4, right: 0, bottom: 4, left: 0 }}>
              <defs>
                <linearGradient id={`g${asset.id ?? asset.ticker}`} x1="0" y1="0" x2="0" y2="1">
                  <stop key="top"    offset="5%"  stopColor={isUp ? "var(--grn)" : "var(--red)"} stopOpacity={0.25} />
                  <stop key="bottom" offset="95%" stopColor={isUp ? "var(--grn)" : "var(--red)"} stopOpacity={0} />
                </linearGradient>
              </defs>
              <YAxis domain={["auto", "auto"]} hide />
              <Area
                type="monotone" dataKey="v"
                stroke={isUp ? "var(--grn)" : "var(--red)"} strokeWidth={1.5}
                fill={`url(#g${asset.id ?? asset.ticker})`} dot={false} isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--mono)", fontSize: 9, color: "var(--txt3)" }}>
            차트 로딩 중…
          </div>
        )}
      </div>
    </div>
  );
}
