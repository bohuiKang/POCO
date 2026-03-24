import { apiClient } from "@/lib/apiClient";

export interface TransactionType {
  id: string;
  name: string;
  amount: number;
  date: string;
  type: "DEPOSIT" | "WITHDRAWAL" | "TRANSFER";
  balanceAfter: number;
  confirmed: boolean;
}

/** 실제 API: 계좌 거래내역 조회 */
export const fetchTransactions = async (accountId?: string): Promise<TransactionType[]> => {
  if (!accountId) return [];
  const response: any = await apiClient.get(`/v1/accounts/${accountId}/transactions`);
  return response?.data?.items ?? [];
};
