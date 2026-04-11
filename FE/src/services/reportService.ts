import { apiClient } from "@/lib/apiClient";

export interface MonthlyReport {
  month: number;
  totalSpent: number;
  insightText: string;
  categorySpending: CategorySpending[];
}

export interface CategorySpending {
  categoryId: string;
  categoryName: string;
  amount: number;
  percentage: number;
  color: string;
}

export interface HistoricalTrend {
  monthLabel: string;
  amount: number;
}

/** 실제 API: 월별 지출 리포트 조회 */
export const fetchMonthlyReport = async (month: number): Promise<MonthlyReport | null> => {
  const response: any = await apiClient.get(`/v1/reports/monthly?month=${month}`);
  return response?.data ?? null;
};

/** 실제 API: 카테고리별 지출 추이 조회 */
export const fetchCategoryTrend = async (categoryId: string): Promise<HistoricalTrend[]> => {
  const response: any = await apiClient.get(`/v1/reports/categories/${categoryId}/trend`);
  return response?.data?.items ?? [];
};
