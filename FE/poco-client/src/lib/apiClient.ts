import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// 요청 인터셉터
apiClient.interceptors.request.use(
  (config) => {
    // 필요한 경우 인증 토큰 추가
    return config;
  },
  (error) => Promise.reject(error)
);

// 응답 인터셉터
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // 글로벌 에러 핸들링
    if (error.response?.status === 401) {
      // 인증 실패 처리 (예: 로그인 페이지 이동)
    }
    return Promise.reject(error);
  }
);

export default apiClient;
