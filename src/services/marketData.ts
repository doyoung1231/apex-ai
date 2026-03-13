/**
 * 시장 데이터 수집 서비스
 * - Finnhub     → 실시간 시세 + 뉴스
 * - Alpha Vantage → 주식 스파크라인 (캐시 1시간, 순차 호출로 rate limit 방지)
 * - CoinGecko   → 암호화폐 시세 + 스파크라인
 * - FRED        → 거시경제 지표
 * - NewsAPI     → 글로벌 뉴스
 */

import type { Asset, NewsItem, ImpactLevel, EventCategory } from "@/types";

// ── 유틸: sleep ───────────────────────────────────────────────────────────────
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

// ── 유틸: fetch with retry ────────────────────────────────────────────────────
async function fetchWithRetry(url: string, options: RequestInit = {}, retries = 3): Promise<Response> {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url, options);
      if (res.status === 429) {
        // rate limit → 대기 후 재시도
        await sleep(1000 * (i + 1));
        continue;
      }
      return res;
    } catch (e) {
      if (i === retries - 1) throw e;
      await sleep(500 * (i + 1));
    }
  }
  throw new Error(`Failed after ${retries} retries: ${url}`);
}

// ── Finnhub ───────────────────────────────────────────────────────────────────
const FH_BASE = "https://finnhub.io/api/v1";
const FH_KEY = () => process.env.FINNHUB_API_KEY!;

export async function fetchFinnhubQuote(symbol: string): Promise<Partial<Asset>> {
  try {
    const res = await fetchWithRetry(
      `${FH_BASE}/quote?symbol=${symbol}&token=${FH_KEY()}`,
      { next: { revalidate: 30 } }
    );
    const data = await res.json();
    return { ticker: symbol, price: data.c ?? 0, change: data.dp ?? 0 };
  } catch {
    return { ticker: symbol, price: 0, change: 0 };
  }
}

export async function fetchCompanyNews(symbol: string, from: string, to: string): Promise<NewsItem[]> {
  try {
    const res = await fetchWithRetry(
      `${FH_BASE}/company-news?symbol=${symbol}&from=${from}&to=${to}&token=${FH_KEY()}`,
      { next: { revalidate: 300 } }
    );
    const data: any[] = await res.json();
    if (!Array.isArray(data)) return [];
    return data.slice(0, 10).map(item => ({
      id: String(item.id),
      headline: item.headline ?? "",
      summary: item.summary,
      source: item.source ?? "",
      url: item.url,
      publishedAt: new Date((item.datetime ?? 0) * 1000).toISOString(),
      category: "기업" as EventCategory,
      impact: "medium" as ImpactLevel,
    }));
  } catch {
    return [];
  }
}

export async function fetchMarketNews(category: "general" | "forex" | "crypto" | "merger" = "general"): Promise<NewsItem[]> {
  try {
    const res = await fetchWithRetry(
      `${FH_BASE}/news?category=${category}&token=${FH_KEY()}`,
      { next: { revalidate: 300 } }
    );
    const data: any[] = await res.json();
    if (!Array.isArray(data)) return [];
    return data.slice(0, 20).map(item => ({
      id: String(item.id),
      headline: item.headline ?? "",
      summary: item.summary,
      source: item.source ?? "",
      url: item.url,
      publishedAt: new Date((item.datetime ?? 0) * 1000).toISOString(),
      category: "거시경제" as EventCategory,
      impact: "medium" as ImpactLevel,
    }));
  } catch {
    return [];
  }
}

// ── Finnhub 주식 캔들 (스파크라인) ───────────────────────────────────────────
export async function fetchFinnhubCandle(symbol: string): Promise<number[]> {
  try {
    const to = Math.floor(Date.now() / 1000);
    const from = to - 60 * 60 * 24 * 35;
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?interval=1d&period1=${from}&period2=${to}`;
    const res = await fetchWithRetry(url, {
      headers: { "User-Agent": "Mozilla/5.0" },
      next: { revalidate: 3600 },
    });
    const data = await res.json();
    const closes = data?.chart?.result?.[0]?.indicators?.quote?.[0]?.close ?? [];
    return closes.filter((v: any) => v != null).slice(-30);
  } catch {
    return [];
  }
}

export async function fetchDailyTimeSeries(symbol: string): Promise<number[]> {
  return fetchFinnhubCandle(symbol);
}

// ── CoinGecko ─────────────────────────────────────────────────────────────────
const CG_BASE = "https://api.coingecko.com/api/v3";
const CG_KEY = () => process.env.COINGECKO_API_KEY;

function cgHeaders(): HeadersInit {
  const key = CG_KEY();
  return key ? { "x-cg-demo-api-key": key } : {};
}

export async function fetchCryptoQuotes(ids: string[] = ["bitcoin", "ethereum"]): Promise<Partial<Asset>[]> {
  try {
    const res = await fetchWithRetry(
      `${CG_BASE}/simple/price?ids=${ids.join(",")}&vs_currencies=usd&include_24hr_change=true&include_market_cap=true`,
      { headers: cgHeaders(), next: { revalidate: 60 } }
    );
    const data = await res.json();
    const idMap: Record<string, { ticker: string; name: string }> = {
      bitcoin: { ticker: "BTC", name: "Bitcoin" },
      ethereum: { ticker: "ETH", name: "Ethereum" },
      solana: { ticker: "SOL", name: "Solana" },
    };
    return ids.map(id => ({
      id,
      ticker: idMap[id]?.ticker ?? id.toUpperCase(),
      name: idMap[id]?.name ?? id,
      price: data[id]?.usd ?? 0,
      change: data[id]?.usd_24h_change ?? 0,
      marketCap: data[id]?.usd_market_cap ?? 0,
      type: "crypto" as const,
    }));
  } catch {
    return ids.map(id => ({ id, ticker: id.toUpperCase(), name: id, price: 0, change: 0, type: "crypto" as const }));
  }
}

export async function fetchCryptoSparkline(id: string = "bitcoin"): Promise<number[]> {
  try {
    const res = await fetchWithRetry(
      `${CG_BASE}/coins/${id}/market_chart?vs_currency=usd&days=30&interval=daily`,
      { headers: cgHeaders(), next: { revalidate: 3600 } }
    );
    const data = await res.json();
    if (!data.prices) return [];
    return data.prices.map(([, price]: [number, number]) => price);
  } catch {
    return [];
  }
}

// ── FRED ──────────────────────────────────────────────────────────────────────
const FRED_BASE = "https://api.stlouisfed.org/fred/series/observations";
const FRED_KEY = () => process.env.FRED_API_KEY;

type FredSeries = "FEDFUNDS" | "CPIAUCSL" | "UNRATE" | "GDP" | "DGS10";

export async function fetchFredIndicator(series: FredSeries): Promise<{ value: number; date: string }> {
  if (!FRED_KEY()) return { value: 0, date: "" };
  try {
    const res = await fetchWithRetry(
      `${FRED_BASE}?series_id=${series}&api_key=${FRED_KEY()}&file_type=json&sort_order=desc&limit=1`,
      { next: { revalidate: 86400 } }
    );
    const data = await res.json();
    const obs = data.observations?.[0];
    return { value: parseFloat(obs?.value ?? "0"), date: obs?.date ?? "" };
  } catch {
    return { value: 0, date: "" };
  }
}

// ── NewsAPI ───────────────────────────────────────────────────────────────────
const NA_BASE = "https://newsapi.org/v2";
const NA_KEY = () => process.env.NEWS_API_KEY;

export async function fetchFinancialNews(): Promise<NewsItem[]> {
  if (!NA_KEY()) return [];
  try {
    const res = await fetchWithRetry(
      `${NA_BASE}/top-headlines?category=business&language=en&apiKey=${NA_KEY()}`,
      { next: { revalidate: 300 } }
    );
    const data = await res.json();
    return (data.articles ?? []).slice(0, 15).map((a: any, i: number) => ({
      id: String(i),
      headline: a.title ?? "",
      summary: a.description,
      source: a.source?.name ?? "Unknown",
      url: a.url,
      publishedAt: a.publishedAt ?? new Date().toISOString(),
      category: "거시경제" as EventCategory,
      impact: "medium" as ImpactLevel,
    }));
  } catch {
    return [];
  }
}
