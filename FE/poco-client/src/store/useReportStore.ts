import { create } from "zustand";
import {
  fetchMonthlyReport,
  fetchCategoryTrend,
  type MonthlyReport,
  type HistoricalTrend,
} from "@/services/reportService";

interface ReportState {
  currentReport: MonthlyReport | null;
  selectedCategoryTrend: HistoricalTrend[];
  selectedCategoryId: string | null;
  isLoading: boolean;

  fetchReport: (month: number) => Promise<void>;
  selectCategory: (categoryId: string) => Promise<void>;
}

export const useReportStore = create<ReportState>((set, get) => ({
  currentReport: null,
  selectedCategoryTrend: [],
  selectedCategoryId: null,
  isLoading: false,

  fetchReport: async (month: number) => {
    if (get().isLoading) return;
    set({ isLoading: true });
    try {
      const report = await fetchMonthlyReport(month);
      set({ currentReport: report, isLoading: false });

      // 첫 번째 카테고리 자동 선택 (null-safe)
      if (report && report.categorySpending && report.categorySpending.length > 0) {
        get().selectCategory(report.categorySpending[0].categoryId);
      }
    } catch (error) {
      console.error("fetchReport failed:", error);
      set({ isLoading: false, currentReport: null });
    }
  },

  selectCategory: async (categoryId: string) => {
    set({ selectedCategoryId: categoryId });
    try {
      const trend = await fetchCategoryTrend(categoryId);
      set({ selectedCategoryTrend: trend });
    } catch (error) {
      console.error("fetchCategoryTrend failed:", error);
      set({ selectedCategoryTrend: [] });
    }
  },
}));
