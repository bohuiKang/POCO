import axios from "axios";
import { useAuthStore } from "@/store/useAuthStore";

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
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

// 응답 인터셉터: 401 처리 및 data 언래핑
apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      console.warn("[apiClient] 401:", error.config?.url);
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
