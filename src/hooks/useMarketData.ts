import { useState, useEffect, useCallback } from "react";
import type { Asset, NewsItem } from "@/types";

interface UseMarketDataReturn<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

function useMarketFetch<T>(type: string, intervalMs = 60_000): UseMarketDataReturn<T> {
  const [data,    setData]    = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState<string | null>(null);

  const fetch_ = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch(`/api/market?${type}`);
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? `HTTP ${res.status}`);
      }
      setData(await res.json());
    } catch (err: any) {
      setError(err.message ?? "알 수 없는 오류");
    } finally {
      setLoading(false);
    }
  }, [type]);

  useEffect(() => {
    fetch_();
    const id = setInterval(fetch_, intervalMs);
    return () => clearInterval(id);
  }, [fetch_, intervalMs]);

  return { data, loading, error, refetch: fetch_ };
}

// 전체 자산 오버뷰 (60초)
export function useMarketOverview() {
  return useMarketFetch<{
    stocks: Asset[];
    cryptos: Asset[];
    lastUpdated: string;
  }>("type=overview", 60_000);
}

// 거시경제 FRED (1시간)
export function useMacroData() {
  return useMarketFetch<{
    fedFunds:      { value: number; date: string };
    cpi:           { value: number; date: string };
    unemployment:  { value: number; date: string };
    treasuryYield: { value: number; date: string };
  }>("type=macro", 3_600_000);
}

// 뉴스 (5분)
export function useNewsData() {
  return useMarketFetch<{ news: NewsItem[] }>("type=news", 300_000);
}

// 단일 종목 스파크라인 (1시간)
export function useSparkline(symbol: string) {
  return useMarketFetch<{ symbol: string; data: number[] }>(
    `type=sparkline&symbol=${symbol}`, 3_600_000
  );
}

// 개별 종목 상세 (예측 페이지, 5분)
export function useAssetDetail(symbol: string, isCrypto = false) {
  return useMarketFetch<{
    quote:     Partial<Asset>;
    sparkline: number[];
    news:      NewsItem[];
  }>(`type=${isCrypto ? "crypto-asset" : "asset"}&symbol=${symbol}`, 300_000);
}
