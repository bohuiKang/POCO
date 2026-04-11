import { apiClient } from "@/lib/apiClient";

export interface UserInfo {
  id: number;
  name: string;
  phoneNumber: string;
  bankUserId: number | null;
  onboardingStatus: string;
}

/** 실제 API: 내 정보 조회 */
export const fetchUserInfo = async (): Promise<UserInfo> => {
  const response: any = await apiClient.get("/v1/users/me");
  return response?.data;
};
