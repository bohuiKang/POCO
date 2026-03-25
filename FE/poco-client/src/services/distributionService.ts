import apiClient from '@/lib/apiClient';

export interface DistributionItem {
  accountNo: string;
  accountName: string;
  bankName: string;
  amount: number;
  categoryLabel: string;
}

export interface DistributionProposal {
  proposalId: number;
  yearMonth: string;
  salaryAmount: number;
  status: string;
  items: DistributionItem[];
  createdAt: string;
}

export const distributionService = {
  /** 현재 대기 중인 분배 제안 조회 */
  getProposal: async (userId: number): Promise<DistributionProposal | null> => {
    const res = await apiClient.get(`/v1/users/${userId}/distribution/proposal`);
    // apiClient 인터셉터가 이미 response.data를 반환하므로
    // res = { data: { proposal } } → res.data 가 proposal 객체
    return (res as { data: DistributionProposal | null })?.data ?? null;
  },

  /** 제안 확인 → 이체 실행 */
  confirm: async (userId: number, proposalId: number): Promise<void> => {
    await apiClient.post(`/v1/users/${userId}/distribution/proposal/${proposalId}/confirm`);
  },

  /** 제안 취소 */
  cancel: async (userId: number, proposalId: number): Promise<void> => {
    await apiClient.post(`/v1/users/${userId}/distribution/proposal/${proposalId}/cancel`);
  },
};
