import { apiClient } from "@/lib/apiClient";

// 실제 백엔드에서 오는 계좌 타입 (GET /api/v1/accounts/users/{userId}/accounts)
export interface AccountItem {
  id: number;
  name: string;
  status: string | null;
  bankCode: string;
  bankName: string;
  accountNo: string;
  accountTypeName: string;
  accountBalance: number;
  currency: string;
  main: boolean;
}

/** 실제 API: 사용자의 계좌 목록 조회 */
export const fetchAccountsByUserId = async (userId: number): Promise<AccountItem[]> => {
  const raw: any = await apiClient.get(`/v1/accounts/users/${userId}/accounts`);
  // apiClient 인터셉터가 response.data를 반환하므로 raw = HTTP 응답 body
  // body 구조: { "data": { "items": [...] } }
  console.log("[accountService] raw (=body):", JSON.stringify(raw).slice(0, 300));
  const items = raw?.data?.items;
  console.log("[accountService] items:", items);
  return Array.isArray(items) ? items : [];
};

/** 실제 API: 주거래 계좌 설정 */
export const setMainAccount = async (userId: number, accountId: number): Promise<void> => {
  await apiClient.patch(`/v1/accounts/users/${userId}/accounts/${accountId}/main`);
};
