export interface LoginRequest {
  provider: "KAKAO" | "APPLE";
  token: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}
