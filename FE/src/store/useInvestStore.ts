import { create } from "zustand";
import { 
  fetchInvestPortfolio, 
  fetchWatchlist, 
  fetchSurplusAssets,
  fetchAIRecommendations,
  linkSecuritiesAccount,
  type Portfolio, 
  type Stock,
  type SurplusAsset
} from "@/services/investService";

interface InvestState {
  isLinked: boolean;
  isLinking: boolean;
  portfolio: Portfolio | null;
  watchlist: Stock[];
  recommendations: Stock[];
  surplusAssets: SurplusAsset[];
  isLoading: boolean;
  
  fetchInvestData: () => Promise<void>;
  fetchSurplusData: () => Promise<void>;
  linkAccount: (bankName: string) => Promise<void>;
  transferSurplus: (amounts: Record<string, number>) => Promise<void>;
}

export const useInvestStore = create<InvestState>((set, get) => ({
  isLinked: false, // Default to false to show the linking flow
  isLinking: false,
  portfolio: null,
  watchlist: [],
  recommendations: [],
  surplusAssets: [],
  isLoading: false,

  fetchInvestData: async () => {
    if (!get().isLinked) return;
    if (get().isLoading) return;

    set({ isLoading: true });
    try {
      const [portfolioData, watchlistData, recommendationData] = await Promise.all([
        fetchInvestPortfolio(),
        fetchWatchlist(),
        fetchAIRecommendations()
      ]);
      set({ 
        portfolio: portfolioData, 
        watchlist: watchlistData, 
        recommendations: recommendationData,
        isLoading: false 
      });
    } catch (error) {
      console.error("fetchInvestData failed:", error);
      set({ isLoading: false });
    }
  },

  fetchSurplusData: async () => {
    try {
      const data = await fetchSurplusAssets();
      set({ surplusAssets: data });
    } catch (error) {
      console.error("fetchSurplusData failed:", error);
    }
  },

  linkAccount: async (bankName: string) => {
    set({ isLinking: true });
    try {
      const success = await linkSecuritiesAccount(bankName);
      if (success) {
        set({ isLinked: true, isLinking: false });
        get().fetchInvestData();
      }
    } catch (error) {
      console.error("linkAccount failed:", error);
      set({ isLinking: false });
    }
  },

  transferSurplus: async (amounts: Record<string, number>) => {
    set({ isLoading: true });
    try {
      // Simulate API call for transfer
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Update local surplus state (subtract transferred amounts)
      const currentSurplus = get().surplusAssets;
      const updatedSurplus = currentSurplus.map(asset => ({
        ...asset,
        amount: asset.amount - (amounts[asset.categoryId] || 0)
      })).filter(asset => asset.amount > 0);
      
      set({ surplusAssets: updatedSurplus, isLoading: false });
      
      // Refresh portfolio to show updated buying power
      get().fetchInvestData();
      
      alert("투자 계좌로 이체가 완료되었습니다.");
    } catch (error) {
      console.error("transferSurplus failed:", error);
      set({ isLoading: false });
    }
  }
}));
