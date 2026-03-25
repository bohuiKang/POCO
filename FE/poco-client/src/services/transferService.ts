import { apiClient } from '@/lib/apiClient';

export interface TransferRequest {
  fromAccountNo: string;
  toAccountNo: string;
  amount: number;
  memo?: string;
  pin: string;
}

export const transferService = {
  /**
   * 계좌 이체 실행 (poco-core 경유)
   */
  async transfer(userId: number | string, req: TransferRequest): Promise<void> {
    const res = await apiClient.post(`/v1/users/${userId}/transfers`, req);
    return res.data;
  }
};
