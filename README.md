# APEX AI – 투자 시뮬레이터

> ⚠️ **면책 고지**: 이 프로젝트는 **교육 및 시뮬레이션 목적**으로 제작되었습니다. 실제 투자 조언이 아닙니다.

AI 기반 글로벌 시장 분석 및 예측 시뮬레이션 플랫폼입니다.

---

## 빠른 시작

### 1. 의존성 설치

```bash
npm install
```

### 2. 환경변수 설정

```bash
cp .env.example .env.local
```

`.env.local`을 열고 아래 API 키를 채워주세요:

| 변수명 | 용도 | 발급 URL |
|--------|------|----------|
| `ANTHROPIC_API_KEY` | Claude AI 분석 (필수) | https://console.anthropic.com |
| `ALPHA_VANTAGE_API_KEY` | 주식/지수 데이터 | https://www.alphavantage.co/support/#api-key |
| `FINNHUB_API_KEY` | 실시간 주식 + 뉴스 | https://finnhub.io |
| `NEWS_API_KEY` | 글로벌 뉴스 | https://newsapi.org |
| `COINGECKO_API_KEY` | 암호화폐 (무료 플랜은 불필요) | https://www.coingecko.com/en/api |
| `FRED_API_KEY` | 미국 거시경제 지표 | https://fred.stlouisfed.org/docs/api/api_key.html |

### 3. 개발 서버 실행

```bash
npm run dev
```

http://localhost:3000 에서 확인하세요.

---

## 프로젝트 구조

```
apex-ai/
├── .env.local                  ← API 키 설정 (git 제외)
├── .env.example                ← 키 목록 예시 (git 포함)
├── src/
│   ├── app/
│   │   ├── layout.tsx          ← 루트 레이아웃
│   │   ├── page.tsx            ← 메인 진입점
│   │   ├── globals.css         ← 전역 스타일
│   │   └── api/
│   │       ├── analyze/        ← POST /api/analyze  (Claude 스트리밍)
│   │       └── market/         ← GET  /api/market   (시장 데이터 통합)
│   ├── components/
│   │   ├── layout/             ← 페이지별 컴포넌트
│   │   │   ├── Sidebar.tsx
│   │   │   ├── Topbar.tsx
│   │   │   ├── Dashboard.tsx
│   │   │   ├── EventFeed.tsx
│   │   │   ├── Prediction.tsx
│   │   │   ├── Simulation.tsx
│   │   │   ├── Sentiment.tsx
│   │   │   └── Watchlist.tsx
│   │   └── ui/                 ← 재사용 UI 컴포넌트
│   │       ├── AITextBox.tsx
│   │       ├── AssetCard.tsx
│   │       └── GaugeBar.tsx
│   ├── hooks/
│   │   ├── useStreamAnalysis.ts ← Claude SSE 스트리밍 훅
│   │   └── useMarketData.ts     ← 시장 데이터 폴링 훅
│   ├── services/
│   │   ├── anthropic.ts        ← Claude API 서비스 (서버사이드)
│   │   └── marketData.ts       ← Alpha Vantage / Finnhub / CoinGecko / FRED
│   ├── store/
│   │   └── index.ts            ← Zustand 글로벌 상태
│   ├── types/
│   │   └── index.ts            ← 공유 TypeScript 타입
│   └── utils/
│       └── formatters.ts       ← 숫자/날짜 포맷 유틸
└── README.md
```

---

## API 엔드포인트

### `POST /api/analyze`
Claude AI 분석 (SSE 스트리밍)

```json
// Request
{ "prompt": "NASDAQ 단기 전망 분석해줘", "structured": false }

// Response (text/event-stream)
data: {"text": "현재 "}
data: {"text": "NASDAQ은..."}
data: [DONE]
```

### `GET /api/market?type=overview|crypto|news|macro|sparkline`
시장 데이터 통합 엔드포인트

```
?type=overview   → 주식 + 크립토 전체 시세
?type=crypto     → 암호화폐 시세 + 스파크라인
?type=news       → 뉴스 피드
?type=macro      → 연준금리, CPI, 실업률, 국채수익률
?type=sparkline&symbol=AAPL → 30일 종가 배열
```

---

## 기술 스택

- **Frontend**: Next.js 14, React 18, TypeScript, TailwindCSS
- **Charts**: Recharts
- **State**: Zustand
- **AI**: Anthropic Claude (claude-opus-4-6)
- **Data**: Alpha Vantage, Finnhub, CoinGecko, FRED, NewsAPI
