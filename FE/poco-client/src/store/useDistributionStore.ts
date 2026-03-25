import { create } from 'zustand';
import { distributionService, type DistributionProposal } from '@/services/distributionService';
import { useAuthStore } from '@/store/useAuthStore';

interface DistributionState {
  proposal: DistributionProposal | null;
  isLoading: boolean;
  isExecuting: boolean;
  error: string | null;

  fetchProposal: () => Promise<void>;
  confirm: () => Promise<void>;
  cancel: () => Promise<void>;
  reset: () => void;
}

export const useDistributionStore = create<DistributionState>((set, get) => ({
  proposal: null,
  isLoading: false,
  isExecuting: false,
  error: null,

  fetchProposal: async () => {
    const userId = useAuthStore.getState().userId;
    if (!userId) return;
    set({ isLoading: true, error: null });
    try {
      const proposal = await distributionService.getProposal(userId);
      set({ proposal, isLoading: false });
    } catch {
      set({ isLoading: false, error: '분배 제안을 불러오지 못했습니다.' });
    }
  },

  confirm: async () => {
    const { proposal } = get();
    const userId = useAuthStore.getState().userId;
    if (!proposal || !userId) return;
    set({ isExecuting: true, error: null });
    try {
      await distributionService.confirm(userId, proposal.proposalId);
      set({ proposal: null, isExecuting: false });
    } catch {
      set({ isExecuting: false, error: '이체에 실패했습니다. 잠시 후 다시 시도해주세요.' });
    }
  },

  cancel: async () => {
    const { proposal } = get();
    const userId = useAuthStore.getState().userId;
    if (!proposal || !userId) return;
    try {
      await distributionService.cancel(userId, proposal.proposalId);
      set({ proposal: null });
    } catch {
      // 취소 실패는 조용히 무시
      set({ proposal: null });
    }
  },

  reset: () => set({ proposal: null, isLoading: false, isExecuting: false, error: null }),
}));
