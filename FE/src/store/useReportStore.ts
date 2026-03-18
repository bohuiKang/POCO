import { create } from "zustand";
import { fetchHomeBudgetSummary, type HomeBudgetSummary } from "@/services/reportService";

/**
 * [Home 화면 전용 스토어]
 * 이 스토어는 전체 Report 도메인이 아닌, 
 * '홈 화면 전용 지출 요약(축약 조회)' 데이터를 캐싱하기 위한 목적입니다.
 * 
 * * Report 도메인 자체의 상세 분석 데이터는 ReportPage 내부 지역 상태와 Service 호출로 관리됩니다.
 */
interface ReportStoreState {
  budget: HomeBudgetSummary | null;
  isLoading: boolean;
  fetchReportData: () => Promise<void>;
}

export const useReportStore = create<ReportStoreState>((set, get) => ({
  budget: null,
  isLoading: false,

  fetchReportData: async () => {
    if (get().budget || get().isLoading) return;

    set({ isLoading: true });
    try {
      const data = await fetchHomeBudgetSummary();
      set({ budget: data, isLoading: false });
    } catch (error) {
      console.error("fetchReportData failed:", error);
      set({ isLoading: false });
    }
  }
}));
