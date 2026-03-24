import apiClient from '@/lib/apiClient';

export interface BudgetStatusItem {
  mainCategoryId: number;
  categoryName: string;
  targetAmount: number;
  spentAmount: number;
  remainingAmount: number;
  usageRate: number;
  statusMessage: string;
}

export interface BudgetComparison {
  mainCategoryId: number;
  categoryName: string;
  thisMonthAmount: number;
  lastMonthAmount: number;
  changeRate: number;
}

export const budgetService = {
  // 예산 현황 조회 (C1)
  getBudgetStatuses: async (userId: number, yearMonth?: string) => {
    const today = new Date();
    const ym = yearMonth ?? `${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, '0')}`;
    const res = await apiClient.get<{ data: BudgetStatusItem[] }>(`/v1/users/${userId}/budgets/status-summaries`, {
      params: { yearMonth: ym },
    });
    return (res.data as any)?.data ?? res.data ?? [];
  },

  // 예산 항목 조회
  getBudgetItems: async (userId: number, yearMonth: string) => {
    const res = await apiClient.get(`/v1/users/${userId}/budgets/${yearMonth}/budget-items`);
    return res.data;
  },

  // 전월 대비 비교 (C3 리포트용)
  getBudgetComparisons: async (userId: number, yearMonth?: string) => {
    const today = new Date();
    const ym = yearMonth ?? `${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, '0')}`;
    const res = await apiClient.get<{ data: BudgetComparison[] }>(`/v1/users/${userId}/budgets/comparisons`, {
      params: { yearMonth: ym },
    });
    return (res.data as any)?.data ?? res.data ?? [];
  },
};
