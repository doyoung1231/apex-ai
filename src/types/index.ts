// ─── Asset ──────────────────────────────────────────────────────────────────
export type AssetType = "stock" | "index" | "crypto";

export interface Asset {
  id: string;
  ticker: string;
  name: string;
  price: number;
  change: number;        // % 1일 변동
  volume?: number;
  marketCap?: number;
  type: AssetType;
  sparkline?: number[];
}

// ─── News / Events ───────────────────────────────────────────────────────────
export type ImpactLevel = "high" | "medium" | "low";
export type EventCategory =
  | "통화정책"
  | "지정학"
  | "기업"
  | "기술"
  | "크립토"
  | "규제"
  | "거시경제";

export interface NewsItem {
  id: string;
  headline: string;
  summary?: string;
  source: string;
  url?: string;
  publishedAt: string;   // ISO 8601
  category: EventCategory;
  impact: ImpactLevel;
  affectedAssets?: string[];
}

// ─── AI Analysis ─────────────────────────────────────────────────────────────
export interface AIAnalysisResult {
  sentiment: "강세" | "약세" | "중립";
  confidence: number;         // 0~1
  riskLevel: "낮음" | "중간" | "높음";
  affectedAssets: string[];
  impactLevel: ImpactLevel;
  reasoning: string;
  shortTermDirection?: "상승" | "하락" | "횡보";
  upProbability?: number;     // 0~100
  keyDrivers?: string[];
  keyRisks?: string[];
}

// ─── Simulation ───────────────────────────────────────────────────────────────
export interface SimulationResult {
  scenario: string;
  affectedSectors: { name: string; direction: "상승" | "하락"; magnitude: string }[];
  indexReactions: { name: string; expectedChange: string }[];
  cryptoReactions: { name: string; expectedChange: string }[];
  shortTermOutlook: string;
  midTermOutlook: string;
  historicalComparison?: string;
  rawText: string;
}

// ─── Sentiment ────────────────────────────────────────────────────────────────
export interface SectorSentiment {
  name: string;
  score: number;    // 0~100
  bull: boolean;
  change?: number;
}

// ─── Market Overview ──────────────────────────────────────────────────────────
export interface MarketOverview {
  assets: Asset[];
  lastUpdated: string;
  globalRisk: "낮음" | "중간" | "높음";
}
