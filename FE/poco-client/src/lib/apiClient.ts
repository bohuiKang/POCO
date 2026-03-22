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
  (error) => {
    // 글로벌 에러 핸들링
    if (error.response?.status === 401) {
      // 인증 실패 처리 (예: 로그인 페이지 이동)
    }
    return Promise.reject(error);
  }
);

export default apiClient;
