import { apiClient } from '@/lib/apiClient';
import { useAuthStore } from '@/store/useAuthStore';

// ====== 기존 타입 (유지) ======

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

// ====== 추가 타입 ======

export interface UpdateUserResponse {
  userId: number;
  name: string;
  salaryAmount: number | null;
  salaryDay: number | null;
  updatedAt: string;
}

export interface NotificationItem {
  notificationId: number;
  title: string;
  read: boolean;
  createdAt: string;
}

export interface MyDataConnection {
  myDataConnectionId: number;
  userId: number;
  institutionId: string;
  connectionStatus: string; // "CONNECTED" | "DISCONNECTED" | "REVOKED"
  connectedAt: string;
  lastSyncedAt: string | null;
}

// ====== 헬퍼 ======

function getUserId(): number {
  return useAuthStore.getState().userId || 9999;
}

// ====== 기존 API (그대로 유지) ======

export const fetchUserInfo = async (): Promise<UserInfo | null> => {
  const userId = getUserId();
  try {
    const res: any = await apiClient.get(`/v1/users/${userId}`);
    return res?.data || res;
  } catch (e) {
    console.error('[myService] fetchUserInfo failed:', e);
    return null;
  }
};

export const fetchAccounts = async (): Promise<AccountInfo[]> => {
  const userId = getUserId();
  try {
    const res: any = await apiClient.get(`/v1/accounts/users/${userId}/accounts`);
    return res?.data?.items || res?.items || [];
  } catch (e) {
    console.error('[myService] fetchAccounts failed:', e);
    return [];
  }
};

export const setMainAccount = async (accountId: number): Promise<void> => {
  const userId = getUserId();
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

// ====== 추가 API ======

/**
 * 급여 정보 수정
 * PATCH /api/v1/users/{userId}
 */
export const updateUserInfo = async (data: {
  name?: string;
  salaryAmount?: number;
  salaryDay?: number;
}): Promise<UpdateUserResponse> => {
  const userId = getUserId();
  const res: any = await apiClient.patch(`/v1/users/${userId}`, data);
  return res?.data || res;
};

/**
 * 알림 목록 조회
 * GET /api/v1/users/{userId}/notifications
 */
export const fetchNotifications = async (
  read?: boolean,
  page = 0,
  size = 20
): Promise<{ items: NotificationItem[]; totalElements: number }> => {
  const userId = getUserId();
  const params: any = { page, size };
  if (read !== undefined) params.read = read;
  try {
    const res: any = await apiClient.get(`/v1/users/${userId}/notifications`, { params });
    return {
      items: res?.data?.items || res?.items || [],
      totalElements: res?.data?.totalElements || 0,
    };
  } catch (e) {
    console.error('[myService] fetchNotifications failed:', e);
    return { items: [], totalElements: 0 };
  }
};

/**
 * 알림 읽음 처리
 * PATCH /api/v1/notifications/{notificationId}
 */
export const markNotificationAsRead = async (notificationId: number): Promise<void> => {
  await apiClient.patch(`/v1/notifications/${notificationId}`);
};

/**
 * 마이데이터 연동 목록 조회
 * GET /api/v1/users/{userId}/mydata-connections
 */
export const fetchMyDataConnections = async (): Promise<MyDataConnection[]> => {
  const userId = getUserId();
  try {
    const res: any = await apiClient.get(`/v1/users/${userId}/mydata-connections`);
    return res?.data?.items || res?.items || [];
  } catch (e) {
    console.error('[myService] fetchMyDataConnections failed:', e);
    return [];
  }
};

/**
 * 마이데이터 연동 해제
 * DELETE /api/v1/mydata-connections/{myDataConnectionId}
 */
export const disconnectMyData = async (myDataConnectionId: number): Promise<void> => {
  await apiClient.delete(`/v1/mydata-connections/${myDataConnectionId}`);
};
