import axios from 'axios';
import { useAuthStore } from '@/store/useAuthStore';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// 요청 인터셉터
apiClient.interceptors.request.use(
  (config) => {
    // 인증 토큰 추가
    const token = useAuthStore.getState().accessToken;
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 응답 인터셉터
apiClient.interceptors.response.use(
  (response) => {
    // 백엔드의 BaseResponse { data: T } 구조를 대응
    // response.data가 Axios의 응답 바디이며, 그 안에 .data 필드가 있다면 페이로드만 반환
    if (response.data && typeof response.data === 'object' && 'data' in response.data) {
      return { ...response, data: response.data.data };
    }
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // 401 에러(Unauthorized)가 발생하고, 아직 재시도하지 않은 요청인 경우
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // 토큰 갱신 요청 (리프레시 토큰은 HttpOnly 쿠키에 있으므로 별도 추출 불필요)
        const response = await axios.post(`${import.meta.env.VITE_API_BASE_URL || ''}/api/v1/sessions/refresh`, {}, {
          withCredentials: true,
        });

        if (response.data && response.data.data) {
          const { accessToken } = response.data.data;
          
          // 전역 상태 업데이트
          useAuthStore.getState().setToken(accessToken);

          // 새로운 토큰으로 헤더 교체 후 원래 요청 재시도
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          return apiClient(originalRequest);
        }
      } catch (refreshError) {
        // 리프레시 토큰도 만료된 경우 로그아웃 처리
        console.error('세션이 만료되었습니다. 다시 로그인해주세요.');
        useAuthStore.getState().clearAuth();
        // 필요 시 window.location.href = '/login' 등 추가 가능
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;
