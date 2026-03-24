import { apiClient } from "@/lib/apiClient";

export interface BudgetCategory {
  name: string;
  amount: number;
  currentBalance: number;
  percentage: number;
  status: 'NORMAL' | 'CAUTION' | 'DANGER';
  bankName: string;
  accountNumber: string;
  color?: string;
}

/** 실제 API: AI 추천 예산 카테고리 조회 */
export const fetchRecommendedCategories = async (): Promise<BudgetCategory[]> => {
  const response: any = await apiClient.get("/v1/budgets/recommendations");
  return response?.data?.items ?? [];
};
