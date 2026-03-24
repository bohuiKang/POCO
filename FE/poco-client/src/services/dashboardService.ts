import apiClient from '@/lib/apiClient';

export interface MainAccountInfo {
  bankName: string;
  accountName: string;
  accountNo: string;
  accountBalance: number;
}

export interface BudgetChipInfo {
  mainCategoryId: number;
  categoryName: string;
  budgetAmount: number;
  spentAmount: number;
  remainingAmount: number;
  statusMessage: string;
}

export interface RecentTransactionInfo {
  transactionId: number;
  transactionAt: string;
  merchantName: string;
  amount: number;
  transactionKind: string;
}

export interface DashboardSummary {
  mainAccount: MainAccountInfo | null;
  budgetChips: BudgetChipInfo[];
  recentTransactions: RecentTransactionInfo[];
  spentAmount: number;
  remainingAmount: number;
  budgetAmount: number;
  overspendingRiskLevel: 'SAFE' | 'CAUTION' | 'WARNING' | 'DANGER';
}

const today = new Date();
const currentYearMonth = `${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, '0')}`;

export const dashboardService = {
  getDashboard: async (userId: number, yearMonth?: string) => {
    const ym = yearMonth ?? currentYearMonth;
    const res = await apiClient.get<DashboardSummary>(`/v1/users/${userId}/dashboard-summaries`, {
      params: { yearMonth: ym },
    });
    return res.data;
  },
};
