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
    const response = await apiClient.get<OnboardingStatusResponse>(`/api/v1/users/${userId}/onboarding-status`);
    return response.data;
  },

  // 2. 1원 송금 계좌 인증 요청
  requestBankAccountVerification: async (data: CreateBankAccountVerificationRequest) => {
    const response = await apiClient.post<BankAccountVerificationResponse>('/api/v1/bank-account-verifications', data);
    return response.data;
  },

  // 3. 1원 송금 인증 코드(적요) 확인
  verifyBankAccountCode: async (id: number, data: SubmitBankAccountVerificationRequest) => {
    const response = await apiClient.patch(`/api/v1/bank-account-verifications/${id}/verify`, data);
    return response.data;
  },

  // 4. 인증서 발급 및 PIN 설정 (Level 2 토큰 승격)
  issueCertificate: async (userId: number, data: IssueCertificateRequest) => {
    const response = await apiClient.post<TokenResponse>(`/api/v1/users/${userId}/certificates`, data);
    return response.data;
  },

  // 5. 마이데이터 연동
  connectMyData: async (data: MyDataConnectionRequest) => {
    const response = await apiClient.post('/api/v1/mydata-connections', data);
    return response.data;
  },

  // 6. 초기 예산 설정
  setupInitialBudget: async (userId: number, data: BudgetConfig) => {
    const response = await apiClient.put(`/api/v1/users/${userId}/budgets/${data.yearMonth}`, data);
    return response.data;
  }
};
