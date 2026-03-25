import apiClient from '@/lib/apiClient';

export interface MainAccountInfo {
  accountId: number;
  bankName: string;
  balance: number;
}

export interface BudgetChipInfo {
  categoryName: string; // 영문 raw값: FOOD, LIVING, TRANSPORT 등
  spentAmount: number;
  budgetAmount: number;
  color: string;
}

export interface RecentTransactionInfo {
  transactionId: number;
  merchantName: string | null;
  transactionAmount: number;
}

export interface DashboardSummary {
  mainAccount: MainAccountInfo | null;
  budgetChips: BudgetChipInfo[];
  recentTransactions: RecentTransactionInfo[];
  currentMonthSpentAmount: number;
  remainingAmount: number;
  currentMonthBudgetAmount: number;
  overspendingRiskLevel: 'SAFE' | 'CAUTION' | 'WARNING' | 'DANGER';
  onboardingStatus: string;
}

const today = new Date();
const currentYearMonth = `${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, '0')}`;

export const dashboardService = {
  getDashboard: async (userId: number, yearMonth?: string) => {
    const ym = yearMonth ?? currentYearMonth;
    const res = await apiClient.get(`/v1/users/${userId}/dashboard-summaries`, {
      params: { yearMonth: ym },
    });
    return res.data;
  },
};
