import apiClient from '@/lib/apiClient';
import type { 
  IdentityVerificationRequest, 
  IdentityVerificationResponse, 
  SubmitIdentityVerificationRequest, 
  CreateUserRequest, 
  UserResponse, 
  LoginRequest, 
  TokenResponse,
  VerifyPinRequest
} from '@/types/auth';

export const authService = {
  // 1. 본인 인증 요청 (SMS 발송)
  requestIdentityVerification: async (data: IdentityVerificationRequest) => {
    const response = await apiClient.post<IdentityVerificationResponse>('/v1/identity-verifications', data);
    return response.data;
  },

  // 2. 인증 번호 검증
  verifyIdentityCode: async (id: number, data: SubmitIdentityVerificationRequest) => {
    const response = await apiClient.patch<IdentityVerificationResponse>(`/v1/identity-verifications/${id}/verify`, data);
    return response.data;
  },

  // 3. 회원 가입 (본인인증 완료 ID 필요)
  signup: async (data: CreateUserRequest) => {
    const response = await apiClient.post<UserResponse>('/v1/users', data);
    return response.data;
  },

  // 4. 로그인 (세션 생성, Level 1 권한 획득)
  login: async (data: LoginRequest) => {
    const response = await apiClient.post<TokenResponse>('/v1/sessions', data);
    return response.data;
  },

  // 5. PIN 번호 검증 (재로그인 등 특수 상황시 Level 2 권한 획득)
  verifyPin: async (userId: number, data: VerifyPinRequest) => {
    const response = await apiClient.post<TokenResponse>(`/v1/users/${userId}/certificates/verifications`, data);
    return response.data;
  },

  // 6. 로그아웃 (서버 쿠키 및 Redis 세션 삭제)
  logout: async () => {
    await apiClient.post('/v1/sessions/logout');
  }
};
