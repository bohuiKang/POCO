import axios from 'axios';
import { useAuthStore } from '@/store/useAuthStore';
import { PATHS } from '@/router/paths';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// 요청 인터셉터: Bearer 토큰 자동 첨부
apiClient.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().accessToken;
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// RTR: 동시 다중 401 처리를 위한 세마포어
let refreshPromise: Promise<string> | null = null;

// 응답 인터셉터: BaseResponse 언래핑 + RTR
apiClient.interceptors.response.use(
  (response) => {
    // 백엔드 BaseResponse { data: T } → payload 반환
    if (response.data && typeof response.data === 'object' && 'data' in response.data) {
      return { ...response, data: response.data.data };
    }
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // 401이고 아직 재시도하지 않은 요청만 토큰 갱신 시도
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // [RTR 핵심] 이미 갱신 중인 경우 동일한 Promise 공유 → 중복 refresh 방지
        if (!refreshPromise) {
          refreshPromise = axios
            .post(
              `${import.meta.env.VITE_API_BASE_URL || ''}/api/v1/sessions/refresh`,
              {},
              { withCredentials: true }
            )
            .then((res) => {
              const newToken: string = res.data?.data?.accessToken;
              if (!newToken) throw new Error('No access token in refresh response');
              useAuthStore.getState().setToken(newToken);
              return newToken;
            })
            .finally(() => {
              // 갱신 완료(성공/실패 무관) 후 세마포어 해제
              refreshPromise = null;
            });
        }

        const newToken = await refreshPromise;

        // 새 토큰으로 원래 요청 재시도
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return apiClient(originalRequest);
      } catch {
        // 리프레시 토큰도 만료 → 로그아웃 + 온보딩으로 이동
        useAuthStore.getState().clearAuth();
        window.location.replace(PATHS.ONBOARDING);
        return Promise.reject(error);
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;
