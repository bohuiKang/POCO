import { apiClient } from '@/lib/apiClient';
import { useAuthStore } from '@/store/useAuthStore';

export interface UserInfo {
  userId: number;
  name: string;
  phoneNumber: string;
  salaryAmount: number | null;
  salaryDay: number | null;
  onboardingStatus: string;
}

export interface AccountInfo {
  id: number;
  name: string;
  bankCode: string;
  bankName: string;
  accountNo: string;
  accountTypeName: string;
  accountBalance: number;
  currency: string;
  main: boolean;
}

export const fetchUserInfo = async (): Promise<UserInfo | null> => {
  const userId = useAuthStore.getState().userId;
  if (!userId) return null;
  try {
    const res: any = await apiClient.get(`/v1/users/${userId}`);
    return res?.data || res;
  } catch (e) {
    console.error('[myService] fetchUserInfo failed:', e);
    return null;
  }
};

export const fetchAccounts = async (): Promise<AccountInfo[]> => {
  const userId = useAuthStore.getState().userId;
  if (!userId) return [];
  try {
    const res: any = await apiClient.get(`/v1/accounts/users/${userId}/accounts`);
    return res?.data?.items || res?.items || [];
  } catch (e) {
    console.error('[myService] fetchAccounts failed:', e);
    return [];
  }
};

export const setMainAccount = async (accountId: number): Promise<void> => {
  const userId = useAuthStore.getState().userId;
  if (!userId) return;
  await apiClient.patch(`/v1/accounts/users/${userId}/accounts/${accountId}/main`);
};

/**
 * 홈 진입 시 MyData 수동 동기화 요청
 * 실패해도 화면 렌더링에 영향 없음
 */
export const syncMyData = async (): Promise<void> => {
  const userId = useAuthStore.getState().userId;
  if (!userId) return;
  try {
    await apiClient.post(`/v1/users/${userId}/mydata-connections/sync`);
  } catch (e) {
    console.warn('[myService] syncMyData failed (ignored):', e);
  }
};

