/**
 * GET /api/market?type=overview|sparkline|macro|news|asset|crypto-asset
 * 시장 데이터 통합 엔드포인트
 * - 모든 호출은 try/catch로 감싸서 일부 실패해도 나머지 데이터 반환
 * - 주식 스파크라인: Finnhub 캔들 → Alpha Vantage fallback 순서로 시도
 */

import { NextRequest, NextResponse } from "next/server";
import {
  fetchFinnhubQuote,
  fetchCryptoQuotes,
  fetchMarketNews,
  fetchFredIndicator,
  fetchDailyTimeSeries,
  fetchCryptoSparkline,
  fetchCompanyNews,
  fetchFinancialNews,
} from "@/services/marketData";

const STOCK_SYMBOLS = ["AAPL", "NVDA", "TSLA", "MSFT", "GOOGL"];
const CRYPTO_IDS    = ["bitcoin", "ethereum"];

// 주식 이름 매핑
const STOCK_NAMES: Record<string, string> = {
  AAPL: "Apple", NVDA: "NVIDIA", TSLA: "Tesla",
  MSFT: "Microsoft", GOOGL: "Google",
};

export async function GET(req: NextRequest) {
  const type   = req.nextUrl.searchParams.get("type") ?? "overview";
  const symbol = req.nextUrl.searchParams.get("symbol") ?? "AAPL";

  try {
    switch (type) {

      // ── 전체 자산 오버뷰 ─────────────────────────────────────────────────
      case "overview": {
        // 시세는 병렬, 스파크라인은 순차 (rate limit 방지)
        const [stockQuotes, cryptoQuotes] = await Promise.all([
          Promise.all(STOCK_SYMBOLS.map(s => fetchFinnhubQuote(s))),
          fetchCryptoQuotes(CRYPTO_IDS),
        ]);

        // 스파크라인: 순차 호출 + 100ms 간격으로 rate limit 방지
        const stockSparklines: number[][] = [];
        for (const s of STOCK_SYMBOLS) {
          stockSparklines.push(await fetchDailyTimeSeries(s));
          await new Promise(r => setTimeout(r, 100));
        }

        const [btcSpark, ethSpark] = await Promise.all([
          fetchCryptoSparkline("bitcoin"),
          fetchCryptoSparkline("ethereum"),
        ]);

        const stocks = STOCK_SYMBOLS.map((s, i) => ({
          ...stockQuotes[i],
          id:        s,
          name:      STOCK_NAMES[s] ?? s,
          type:      "stock",
          sparkline: stockSparklines[i],
        }));

        const cryptos = cryptoQuotes.map((q, i) => ({
          ...q,
          sparkline: i === 0 ? btcSpark : ethSpark,
        }));

        return NextResponse.json({ stocks, cryptos, lastUpdated: new Date().toISOString() });
      }

      // ── 단일 종목 스파크라인 ─────────────────────────────────────────────
      case "sparkline": {
        const data = await fetchDailyTimeSeries(symbol);
        return NextResponse.json({ symbol, data });
      }

      // ── 거시경제 (FRED) ──────────────────────────────────────────────────
      case "macro": {
        const [fedFunds, cpi, unemployment, treasuryYield] = await Promise.all([
          fetchFredIndicator("FEDFUNDS"),
          fetchFredIndicator("CPIAUCSL"),
          fetchFredIndicator("UNRATE"),
          fetchFredIndicator("DGS10"),
        ]);
        return NextResponse.json({ fedFunds, cpi, unemployment, treasuryYield });
      }

      // ── 뉴스 ─────────────────────────────────────────────────────────────
      case "news": {
        const [marketNews, financialNews] = await Promise.all([
          fetchMarketNews("general"),
          fetchFinancialNews(),
        ]);
        const combined = [...marketNews, ...financialNews]
          .filter(n => n.headline)
          .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
          .slice(0, 25);
        return NextResponse.json({ news: combined });
      }

      // ── 개별 주식 상세 (예측 페이지) ─────────────────────────────────────
      case "asset": {
        const today    = new Date().toISOString().split("T")[0];
        const monthAgo = new Date(Date.now() - 30 * 86400000).toISOString().split("T")[0];
        const [quote, sparkline, news] = await Promise.all([
          fetchFinnhubQuote(symbol),
          fetchDailyTimeSeries(symbol),
          fetchCompanyNews(symbol, monthAgo, today),
        ]);
        return NextResponse.json({ quote, sparkline, news });
      }

      // ── 암호화폐 상세 ────────────────────────────────────────────────────
      case "crypto-asset": {
        const cgId = symbol === "BTC" ? "bitcoin" : symbol === "ETH" ? "ethereum" : symbol.toLowerCase();
        const [quotes, sparkline] = await Promise.all([
          fetchCryptoQuotes([cgId]),
          fetchCryptoSparkline(cgId),
        ]);
        return NextResponse.json({ quote: quotes[0], sparkline });
      }

      default:
        return NextResponse.json({ error: "Invalid type" }, { status: 400 });
    }
  } catch (err) {
    console.error("[/api/market]", err);
    return NextResponse.json({ error: "데이터 조회 오류", detail: String(err) }, { status: 500 });
  }
}
