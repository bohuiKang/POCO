import { create } from "zustand";
import { 
  fetchMonthlyReport, 
  fetchCategoryTrend, 
  type MonthlyReport, 
  type HistoricalTrend 
} from "@/services/reportService";
import { getCardRecommendations, type CardType } from "@/services/cardService";

interface ReportState {
  currentReport: MonthlyReport | null;
  selectedCategoryTrend: HistoricalTrend[];
  selectedCategoryId: string | null;
  recommendedCards: CardType[];
  isLoading: boolean;
  isAnalyzing: boolean;
  
  fetchReport: (month: number) => Promise<void>;
  selectCategory: (categoryId: string) => Promise<void>;
  recommendCards: () => Promise<void>;
}

export const useReportStore = create<ReportState>((set, get) => ({
  currentReport: null,
  selectedCategoryTrend: [],
  selectedCategoryId: null,
  recommendedCards: [],
  isLoading: false,
  isAnalyzing: false,

  fetchReport: async (month: number) => {
    set({ isLoading: true });
    try {
      const report = await fetchMonthlyReport(month);
      set({ currentReport: report, isLoading: false });
      
      // Auto-select first category trend if available
      if (report.categorySpending.length > 0) {
        get().selectCategory(report.categorySpending[0].categoryId);
      }
    } catch (error) {
      console.error("fetchReport failed:", error);
      set({ isLoading: false });
    }
  },

  recommendCards: async () => {
    const { currentReport } = get();
    if (!currentReport || currentReport.categorySpending.length === 0) return;
    
    set({ isAnalyzing: true });
    try {
      // Find top category
      const topCategory = [...currentReport.categorySpending].sort((a, b) => b.amount - a.amount)[0];
      const cards = await getCardRecommendations(topCategory.categoryId);
      set({ recommendedCards: cards, isAnalyzing: false });
    } catch (error) {
      console.error("recommendCards failed:", error);
      set({ isAnalyzing: false });
    }
  },

  selectCategory: async (categoryId: string) => {
    set({ selectedCategoryId: categoryId });
    try {
      const trend = await fetchCategoryTrend(categoryId);
      set({ selectedCategoryTrend: trend });
    } catch (error) {
      console.error("fetchCategoryTrend failed:", error);
    }
  }
}));
