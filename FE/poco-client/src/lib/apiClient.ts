import axios from "axios";
import { useAuthStore } from "@/store/useAuthStore";

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
  // withCredentials는 refresh 호출에만 필요 — 전체 적용 시 Vite 프록시와 충돌
});

// 요청 인터셉터: Bearer 토큰 자동 삽입
apiClient.interceptors.request.use(
  (config) => {
    const accessToken = useAuthStore.getState().accessToken;
    if (accessToken && config.headers) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// RTR 진행 중 여부 (중복 refresh 방지)
let isRefreshing = false;
let pendingRequests: Array<(token: string) => void> = [];

const processQueue = (token: string) => {
  pendingRequests.forEach((resolve) => resolve(token));
  pendingRequests = [];
};

// 응답 인터셉터: 401 시 RTR 시도
apiClient.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config;

    // 401이고, refresh 재시도가 아닌 경우에만 RTR 시도
    if (error.response?.status === 401 && !originalRequest._retry) {
      // 이미 refresh 중이면 큐에 대기
      if (isRefreshing) {
        return new Promise((resolve) => {
          pendingRequests.push((token: string) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            resolve(apiClient(originalRequest));
          });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // RefreshToken은 HttpOnly 쿠키로 자동 전송됨
        const res = await axios.post(
          `${import.meta.env.VITE_API_BASE_URL || "/api"}/v1/sessions/refresh`,
          {},
          { withCredentials: true }
        );

        // 응답 구조: { data: { accessToken, refreshToken, ... } }
        const newAccessToken =
          res.data?.data?.accessToken || res.data?.accessToken;

        if (!newAccessToken) throw new Error("No access token in refresh response");

        useAuthStore.getState().setToken(newAccessToken);
        processQueue(newAccessToken);

        // 원래 요청 재시도
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        // Refresh 실패 → 로그아웃 처리
        console.warn("[apiClient] RTR 실패, 로그아웃 처리");
        pendingRequests = [];
        useAuthStore.getState().clearAuth();
        window.location.href = "/onboarding";
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

/**
 * 개발용: 테스트 토큰 자동 발급
 * 백엔드 POST /api/v1/token이 permitAll()로 열려있음
 */
export async function ensureTestToken(userId: number = 9999): Promise<void> {
  const { accessToken } = useAuthStore.getState();
  if (accessToken) return;

  try {
    const { data } = await axios.post(
      `${import.meta.env.VITE_API_BASE_URL || "/api"}/v1/token`,
      { userId },
      { headers: { "Content-Type": "application/json" } }
    );
    const accessToken = data?.data?.accessToken || data?.accessToken;
    if (accessToken) {
      useAuthStore.getState().setToken(accessToken);
      console.log(`[ensureTestToken] 토큰 발급 완료 (userId=${userId})`);
    }
  } catch (e) {
    console.warn("[ensureTestToken] 토큰 발급 실패:", e);
  }
}

export default apiClient;
