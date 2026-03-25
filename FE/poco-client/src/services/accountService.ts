import apiClient from '@/lib/apiClient';

export interface AccountItem {
  id: number;
  name: string;          // 계좌명 (e.g. 생활비계좌, 저축계좌)
  bankName: string;
  bankCode: string;
  accountNo: string;
  accountTypeName: string;
  accountBalance: number;
  currency: string;
  isMain: boolean;
  status: string;
  recommendedAmount?: number; // AI 추천 예산 금액
}

export interface AccountPage {
  items: AccountItem[];
  page: number;
  size: number;
  totalCount: number;
  totalPages: number;
}

export const accountService = {
  getAccounts: async (userId: number): Promise<AccountItem[]> => {
    const res = await apiClient.get<AccountPage>(`/v1/accounts/users/${userId}/accounts`, {
      params: { page: 0, size: 20 },
    });
    const page = (res.data as any)?.data ?? res.data;
    return page?.items ?? [];
  },
  getAccount: async (accountId: number): Promise<AccountItem> => {
    const res = await apiClient.get<AccountItem>(`/v1/accounts/${accountId}`);
    return (res.data as any)?.data ?? res.data;
  },
  getAccountTransactions: async (accountId: number, page: number = 0, size: number = 50) => {
    const res = await apiClient.get(`/v1/accounts/${accountId}/transactions`, {
      params: { page, size },
    });
    return (res.data as any)?.data ?? res.data;
  },
};
