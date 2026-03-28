import { apiClient } from '@/lib/apiClient';
import { useAuthStore } from '@/store/useAuthStore';

export interface CategoryBurndown {
  categoryId: number;
  categoryName: string;
  targetAmount: number;
  spentAmount: number;
  dailyAvgWeighted: number;
  exhaustionDaysLeft: number | null;
  riskLevel: 'SAFE' | 'WARNING' | 'DANGER';
  riskComment: string | null;
}

export interface BurndownResponse {
  userId: number;
  yearMonth: string;
  today: string;
  daysElapsed: number;
  daysRemaining: number;
  categories: CategoryBurndown[];
}

export async function fetchBurndownPrediction(yearMonth: string): Promise<BurndownResponse> {
  const userId = useAuthStore.getState().userId;
  if (!userId) {
    throw new Error('User not authenticated');
  }

  const response = await apiClient.get<BurndownResponse>(
    `/v1/users/${userId}/budget/burndown`,
    {
      params: { yearMonth },
    }
  );

  return response.data;
}
