import apiClient from '@/lib/apiClient';

export interface Transaction {
  transactionId: number;
  userId: number;
  accountId: number | null;
  transactionAt: string;
  transactionAmount: number;
  transactionKind: string; // CHECK_CARD, ACCOUNT_TRANSFER, ACCOUNT_WITHDRAWAL, ACCOUNT_DEPOSIT
  merchantName: string | null;
  transactionSummary: string | null;
  transactionMemo: string | null;
  transactionAfterBalance: number | null;
  mainCategoryId: number | null;
  subCategoryId: number | null;
  reflectedInSpending: boolean;
  eventStatus: string;
}

export interface TransactionPage {
  items: Transaction[];
  page: number;
  size: number;
  totalCount: number;
  totalPages: number;
}

export const transactionService = {
  getTransactions: async (userId: number): Promise<TransactionPage> => {
    const res = await apiClient.get<TransactionPage>(`/v1/transactions/users/${userId}`);
    return res.data;
  },

  getTransaction: async (transactionId: number) => {
    const res = await apiClient.get<Transaction>(`/v1/transactions/${transactionId}`);
    return res.data;
  },
};
