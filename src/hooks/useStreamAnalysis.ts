/**
 * useStreamAnalysis
 * /api/analyze SSE 스트림을 받아 텍스트를 점진적으로 업데이트하는 훅
 *
 * 사용 예)
 *   const { text, loading, run } = useStreamAnalysis();
 *   <button onClick={() => run("NASDAQ 전망 분석해줘")}>분석</button>
 *   <pre>{text}</pre>
 */

import { useState, useCallback, useRef } from "react";

interface UseStreamAnalysisReturn {
  text: string;
  loading: boolean;
  error: string | null;
  run: (prompt: string) => Promise<void>;
  reset: () => void;
}

export function useStreamAnalysis(): UseStreamAnalysisReturn {
  const [text,    setText]    = useState("");
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const reset = useCallback(() => {
    setText("");
    setError(null);
    setLoading(false);
    abortRef.current?.abort();
  }, []);

  const run = useCallback(async (prompt: string) => {
    abortRef.current?.abort();
    abortRef.current = new AbortController();

    setLoading(true);
    setText("");
    setError(null);

    try {
      const res = await fetch("/api/analyze", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ prompt }),
        signal:  abortRef.current.signal,
      });

      if (!res.ok) throw new Error(`API 오류: ${res.status}`);
      if (!res.body) throw new Error("스트림을 받지 못했습니다.");

      const reader  = res.body.getReader();
      const decoder = new TextDecoder();
      let   buffer  = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const payload = line.slice(6).trim();
          if (payload === "[DONE]") break;

          try {
            const { text: chunk } = JSON.parse(payload);
            if (chunk) setText((prev) => prev + chunk);
          } catch {
            // 파싱 오류 무시
          }
        }
      }
    } catch (err: any) {
      if (err.name !== "AbortError") {
        setError(err.message ?? "알 수 없는 오류");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  return { text, loading, error, run, reset };
}
