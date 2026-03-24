import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { JwtPayload } from '@/types/auth';

interface AuthState {
  accessToken: string | null;
  userId: number | null;
  pinVerified: boolean;
  isAuthenticated: boolean;
  setToken: (token: string) => void;
  clearAuth: () => void;
}

// 간단한 JWT 디코딩 유틸 (브라우저 환경)
const parseJwt = (token: string): JwtPayload | null => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      window.atob(base64).split('').map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join('')
    );
    return JSON.parse(jsonPayload) as JwtPayload;
  } catch (error) {
    return null;
  }
};

// sessionStorage에서 pinVerified 초기값 로드 (같은 탭 새로고침 시 유지)
const getSessionPinVerified = (): boolean => {
  try {
    return typeof window !== 'undefined' && sessionStorage.getItem('pin-verified') === 'true';
  } catch {
    return false;
  }
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      userId: null,
      pinVerified: getSessionPinVerified(), // 탭 세션 기반 초기화
      isAuthenticated: false,

      setToken: (token: string) => {
        const payload = parseJwt(token);
        if (payload) {
          const pinVerified = payload.pinVerified || false;
          // pinVerified=true → sessionStorage에 기록
          // pinVerified=false (RTR 등) → sessionStorage 건드리지 않음 (기존 인증 유지)
          if (pinVerified) {
            sessionStorage.setItem('pin-verified', 'true');
          }
          set({
            accessToken: token,
            userId: payload.userId,
            pinVerified: getSessionPinVerified(), // 항상 sessionStorage 기준
            isAuthenticated: true,
          });
        }
      },

      clearAuth: () => {
        sessionStorage.removeItem('pin-verified');
        set({
          accessToken: null,
          userId: null,
          pinVerified: false,
          isAuthenticated: false,
        });
      },
    }),
    {
      name: 'auth-storage',
      // pinVerified는 localStorage에 저장하지 않음 (sessionStorage로 탭별 관리)
      partialize: (state) => ({
        accessToken: state.accessToken,
        userId: state.userId,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
