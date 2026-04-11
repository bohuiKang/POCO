import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { fetchDashboard, type DashboardData } from '@/services/dashboardService';

interface DashboardState {
  dashboard: DashboardData | null;
  isLoading: boolean;
  error: string | null;
  fetchDashboard: (yearMonth?: string) => Promise<void>;
}

export const useDashboardStore = create<DashboardState>()(
  persist(
    (set, get) => ({
      dashboard: null,
      isLoading: false,
      error: null,

      fetchDashboard: async (yearMonth?: string) => {
        if (get().isLoading) return;
        set({ isLoading: true, error: null });
        try {
          const data = await fetchDashboard(yearMonth);
          set({ dashboard: data, isLoading: false });
        } catch (error) {
          console.error('[useDashboardStore] fetchDashboard failed:', error);
          set({ isLoading: false, error: '대시보드를 불러오지 못했습니다.' });
        }
      },
    }),
    {
      name: 'poco-dashboard-cache', // localStorage key
      // isLoading, error는 캐시 대상 제외
      partialize: (state) => ({ dashboard: state.dashboard }),
    }
  )
);

