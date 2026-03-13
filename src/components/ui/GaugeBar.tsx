"use client";

interface Props {
  label: string;
  value: number;
  max?:  number;
  color?: string;
}

export default function GaugeBar({ label, value, max = 100, color }: Props) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  const c   = color ?? "var(--acc)";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
      <div style={{ fontFamily: "var(--mono)", fontSize: 10, color: "var(--txt2)", width: 100, textTransform: "uppercase" }}>
        {label}
      </div>
      <div style={{ flex: 1, height: 4, background: "var(--bg3)", borderRadius: 2, overflow: "hidden" }}>
        <div style={{ width: `${pct}%`, height: "100%", borderRadius: 2, background: c, transition: "width 1s ease" }} />
      </div>
      <div style={{ fontFamily: "var(--mono)", fontSize: 11, width: 40, textAlign: "right", color: c }}>
        {value}
      </div>
    </div>
  );
}
