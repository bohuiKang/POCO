import apiClient from '@/lib/apiClient';
import type { TokenResponse } from '@/types/auth';
import type {
  OnboardingStatusResponse,
  CreateBankAccountVerificationRequest,
  BankAccountVerificationResponse,
  SubmitBankAccountVerificationRequest,
  IssueCertificateRequest,
  MyDataConnectionRequest,
  BudgetConfig
} from '@/types/onboarding';

export const onboardingService = {
  // 1. 온보딩 상태 조회 (Resume 기능용)
  getOnboardingStatus: async (userId: number) => {
    const response = await apiClient.get<OnboardingStatusResponse>(`/v1/users/${userId}/onboarding/status`);
    return response.data;
  },

  // 2. 1원 계좌 인증 요청 (SMS 대신 1원 송금)
  requestBankAccountVerification: async (data: CreateBankAccountVerificationRequest) => {
    const response = await apiClient.post<BankAccountVerificationResponse>('/v1/bank-account-verifications', data);
    return response.data;
  },

  // 3. 1원 계좌 인증 확인 (입금자명 뒤 4자리)
  verifyBankAccountCode: async (id: number, data: SubmitBankAccountVerificationRequest) => {
    const response = await apiClient.patch(`/v1/bank-account-verifications/${id}/verify`, data);
    return response.data;
  },

  // 4. 인증서 발급 (PIN 설정)
  issueCertificate: async (userId: number, data: IssueCertificateRequest) => {
    const response = await apiClient.post<TokenResponse>(`/v1/users/${userId}/certificates`, data);
    return response.data;
  },

  // 5. 마이데이터 연결
  connectMyData: async (data: MyDataConnectionRequest) => {
    const response = await apiClient.post('/v1/mydata-connections', data);
    return response.data;
  },

  // 6. 초기 예산 설정
  setupInitialBudget: async (userId: number, data: BudgetConfig) => {
    const response = await apiClient.put(`/v1/users/${userId}/budgets/${data.yearMonth}`, data);
    return response.data;
  },

  // 7. 사용자 정보 업데이트 (급여 정보 등)
  updateUserSalary: async (userId: number, data: { salaryAmount: number; salaryDay: number }) => {
    const response = await apiClient.patch(`/v1/users/${userId}`, data);
    return response.data;
  },

  // 8. 연동 계좌 목록 조회 (B5)
  getAccounts: async (userId: number) => {
    const response = await apiClient.get(`/v1/accounts/users/${userId}/accounts`);
    return response.data;
  },

  // 9. 주거래 계좌 설정 (B5)
  setMainAccount: async (userId: number, accountId: number) => {
    const response = await apiClient.patch(`/v1/accounts/users/${userId}/accounts/${accountId}/main`);
    return response.data;
  },

  // 10. AI 예산 추천안 생성 (B8)
  createBudgetRecommendation: async (yearMonth: string) => {
    const response = await apiClient.post('/v1/budget-recommendations', { yearMonth });
    return response.data;
  },

  // 10.1 AI 예산 추천안 상세 조회
  getBudgetRecommendation: async (recommendationId: number) => {
    const response = await apiClient.get(`/v1/budget-recommendations/${recommendationId}`);
    return response.data;
  },

  // 11. AI 예산 추천안 항목 수정 (B9 조정 반영)
  updateBudgetRecommendationItems: async (
    recommendationId: number,
    items: Array<{ mainCategoryId: number; recommendedAmount: number }>
  ) => {
    const response = await apiClient.put(`/v1/budget-recommendations/${recommendationId}/items`, items);
    return response.data;
  },

  // 12. AI 예산 추천안 확정 (B9 → 실제 예산 저장)
  confirmBudgetRecommendation: async (recommendationId: number) => {
    const response = await apiClient.post(`/v1/budget-recommendations/${recommendationId}/confirm`);
    return response.data;
  },
};

