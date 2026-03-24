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
  userId?: number; // Depending on login method
  pin?: string;
  // If password login is supported, add fields here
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
}
