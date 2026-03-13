/**
 * Zustand 글로벌 상태 스토어
 */

import { create } from "zustand/react";
import type { Asset, NewsItem, SectorSentiment } from "@/types";

interface AppState {
  // 선택된 자산 (예측 페이지용)
  selectedAsset: Asset | null;
  setSelectedAsset: (asset: Asset | null) => void;

  // 워치리스트
  watchlist: Asset[];
  addToWatchlist: (asset: Asset) => void;
  removeFromWatchlist: (id: string) => void;

  // 뉴스 캐시
  news: NewsItem[];
  setNews: (news: NewsItem[]) => void;

  // 섹터 감성
  sectorSentiments: SectorSentiment[];
  setSectorSentiments: (s: SectorSentiment[]) => void;

  // 현재 페이지
  currentPage: string;
  setCurrentPage: (page: string) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  selectedAsset: null,
  setSelectedAsset: (asset) => set({ selectedAsset: asset }),

  watchlist: [],
  addToWatchlist: (asset) => {
    const exists = get().watchlist.some((a) => a.id === asset.id);
    if (!exists) set((s) => ({ watchlist: [...s.watchlist, asset] }));
  },
  removeFromWatchlist: (id) =>
    set((s) => ({ watchlist: s.watchlist.filter((a) => a.id !== id) })),

  news: [],
  setNews: (news) => set({ news }),

  sectorSentiments: [
    { name: "기술",     score: 72, bull: true  },
    { name: "에너지",   score: 58, bull: true  },
    { name: "금융",     score: 44, bull: false },
    { name: "크립토",   score: 81, bull: true  },
    { name: "헬스케어", score: 61, bull: true  },
    { name: "소비재",   score: 37, bull: false },
  ],
  setSectorSentiments: (s) => set({ sectorSentiments: s }),

  currentPage: "dashboard",
  setCurrentPage: (page) => set({ currentPage: page }),
}));
