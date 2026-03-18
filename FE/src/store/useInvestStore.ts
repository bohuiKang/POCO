import { create } from "zustand";
import { fetchInvestPortfolio, fetchWatchlist, type Portfolio, type Stock } from "@/services/investService";

interface InvestState {
  portfolio: Portfolio | null;
  watchlist: Stock[];
  isLoading: boolean;
  fetchInvestData: () => Promise<void>;
}

export const useInvestStore = create<InvestState>((set, get) => ({
  portfolio: null,
  watchlist: [],
  isLoading: false,

  fetchInvestData: async () => {
    // 중복 호출 방지 로직 (친구가 요청한 보완 원칙 4번 준수)
    if (get().portfolio || get().isLoading) return;

    set({ isLoading: true });
    try {
      const [portfolioData, watchlistData] = await Promise.all([
        fetchInvestPortfolio(),
        fetchWatchlist()
      ]);
      set({ 
        portfolio: portfolioData, 
        watchlist: watchlistData, 
        isLoading: false 
      });
    } catch (error) {
      console.error("fetchInvestData failed:", error);
      set({ isLoading: false });
    }
  }
}));
