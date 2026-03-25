import { create } from "zustand";
import { 
  fetchCardRecommendations, 
  type CardRecommendation 
} from "@/services/cardRecommendationService";

interface CardRecommendationState {
  recommendations: CardRecommendation[];
  isLoading: boolean;
  error: string | null;
  hasLoadedBefore: boolean;
  
  fetchRecommendations: (yearMonth?: string) => Promise<void>;
  clearRecommendations: () => void;
}

export const useCardRecommendationStore = create<CardRecommendationState>((set, get) => ({
  recommendations: [],
  isLoading: false,
  error: null,
  hasLoadedBefore: false,

  fetchRecommendations: async (yearMonth?: string) => {
    // 이미 로딩 중이면 방어
    if (get().isLoading) return;

    set({ isLoading: true, error: null });
    try {
      const data = await fetchCardRecommendations(yearMonth);
      set({ 
        recommendations: data, 
        isLoading: false,
        hasLoadedBefore: true 
      });
    } catch (error: any) {
      console.error("[useCardRecommendationStore] fetch failed:", error);
      set({ 
        isLoading: false, 
        error: error?.response?.data?.message || "카드 분석을 성공적으로 가져오지 못했습니다. 잠시 후 다시 시도해 주세요.",
        hasLoadedBefore: true
      });
    }
  },

  clearRecommendations: () => {
    set({ recommendations: [], error: null, hasLoadedBefore: false });
  }
}));
