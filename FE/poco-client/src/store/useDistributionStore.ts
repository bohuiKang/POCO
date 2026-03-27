import { create } from 'zustand';
import { distributionService, type DistributionProposal, type ConfirmResult } from '@/services/distributionService';
import { useAuthStore } from '@/store/useAuthStore';

interface DistributionState {
  proposal: DistributionProposal | null;
  isLoading: boolean;
  isExecuting: boolean;
  error: string | null;
  confirmResult: ConfirmResult | null;  // 이체 완료 후 결과
  dismissedThisSession: boolean;        // 세션 내 취소 여부 — true이면 재노출 안 함

  fetchProposal: () => Promise<void>;
  confirm: (skipSweep?: boolean) => Promise<void>;
  cancel: () => Promise<void>;
  reset: () => void;
}

export const useDistributionStore = create<DistributionState>((set, get) => ({
  proposal: null,
  isLoading: false,
  isExecuting: false,
  error: null,
  confirmResult: null,
  dismissedThisSession: false,

  fetchProposal: async () => {
    // 이번 세션에서 이미 취소한 경우 재노출 금지
    if (get().dismissedThisSession) return;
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

  confirm: async (skipSweep = false) => {
    const { proposal } = get();
    const userId = useAuthStore.getState().userId;
    if (!proposal || !userId) return;
    set({ isExecuting: true, error: null, confirmResult: null });
    try {
      const result = await distributionService.confirm(userId, proposal.proposalId, skipSweep);
      set({ proposal: null, isExecuting: false, confirmResult: result });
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
    } catch {
      // 취소 실패는 조용히 무시
    } finally {
      // 취소 여부와 관계없이 세션 내 재노출 차단
      set({ proposal: null, dismissedThisSession: true });
    }
  },

  reset: () => set({ proposal: null, isLoading: false, isExecuting: false, error: null, confirmResult: null, dismissedThisSession: false }),
}));
