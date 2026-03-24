export interface IdentityVerificationRequest {
  name: string;
  phoneNumber: string;
  browserToken?: string;
}

export interface IdentityVerificationResponse {
  identityVerificationId: number;
  userExists: boolean;
  nextAction: string;
  accessToken?: string;
  refreshToken?: string;
  onboardingStatus?: string;
  browserToken?: string;
}

export interface SubmitIdentityVerificationRequest {
  verificationCode: string;
}

export interface CreateUserRequest {
  name: string;
  phoneNumber: string;
  identityVerificationId: number;
}

export interface UserResponse {
  userId: number;
  name: string;
  phoneNumber: string;
  onboardingStatus?: string;
  accessToken?: string;
  refreshToken?: string;
}

export interface LoginRequest {
  phoneNumber: string;  // POST /api/v1/sessions
  pin: string;
  identityVerificationId?: number;  // 본인인증 진행한 경우
  browserToken?: string;            // 신뢰 브라우저 토큰
}

export interface TokenResponse {
  accessToken: string;
  // refreshToken은 HttpOnly 쿠키로 온다고 가정
}

// Token Claims Info (Decoded JWT payload)
export interface JwtPayload {
  sub: string;
  userId: number;
  pinVerified: boolean; // true = Level 2, false = Level 1
  exp: number;
}

export interface VerifyPinRequest {
  pin: string;
  targetAction: string; // MyData/OpenBanking 권한 부여용 ("LOGIN" 아님)
}

