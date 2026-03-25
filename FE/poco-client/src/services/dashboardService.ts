import { apiClient } from '@/lib/apiClient';
import { useAuthStore } from '@/store/useAuthStore';

/* ── BE: DashboardResponse 타입 매핑 ── */

export interface DashboardMainAccount {
  accountId: number;
  accountNo: string;
  bankName: string;
  balance: number;
}

export interface DashboardBudgetChip {
  categoryId?: number;
  categoryName: string;
  spentAmount: number;
  budgetAmount: number;
  color: string;
  accountId?: number;
  accountNo?: string;
  bankName?: string;
}

export interface DashboardTransaction {
  transactionId: number;
  merchantName: string;
  transactionAmount: number;
}

export interface DashboardData {
  currentMonthSpentAmount: number;
  currentMonthBudgetAmount: number;
  remainingAmount: number;
  overspendingRiskLevel: 'DANGER' | 'CAUTION' | 'NORMAL';
  onboardingStatus: string;
  mainAccount: DashboardMainAccount | null;
  budgetChips: DashboardBudgetChip[];
  recentTransactions: DashboardTransaction[];
}

/* ── helpers ── */

function getUserId(): number {
  return useAuthStore.getState().userId || 9999;
}

function getCurrentYearMonth(): string {
  const d = new Date();
  return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}`;
}

/* ── API ── */

/**
 * 홈 대시보드 요약 조회
 * GET /api/v1/users/{userId}/dashboard-summaries?yearMonth=YYYYMM
 */
export const fetchDashboard = async (yearMonth?: string): Promise<DashboardData> => {
  const userId = getUserId();
  const ym = yearMonth || getCurrentYearMonth();
  const raw: any = await apiClient.get(`/v1/users/${userId}/dashboard-summaries`, {
    params: { yearMonth: ym },
  });
  return raw?.data || raw;
};
