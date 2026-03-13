"use client";

interface Props {
  text:    string;
  loading: boolean;
  minHeight?: number;
}

export default function AITextBox({ text, loading, minHeight = 80 }: Props) {
  return (
    <div style={{
      fontFamily: "var(--mono)", fontSize: 12, lineHeight: 1.8, color: "var(--txt)",
      background: "var(--bg2)", border: "1px solid var(--line)", borderRadius: 3,
      padding: 14, whiteSpace: "pre-wrap", minHeight,
    }}>
      {loading && !text ? (
        <span style={{ color: "var(--txt3)" }}>
          분석 중<span className="blink"> ▋</span>
        </span>
      ) : (
        <>
          {text}
          {loading && <span className="ai-cursor" />}
        </>
      )}
    </div>
  );
}
