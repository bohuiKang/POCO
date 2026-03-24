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

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      userId: null,
      pinVerified: false,
      isAuthenticated: false,

      setToken: (token: string) => {
        const payload = parseJwt(token);
        if (payload) {
          set({
            accessToken: token,
            userId: payload.userId,
            pinVerified: payload.pinVerified || false, // Level 2 여부
            isAuthenticated: true,
          });
        }
      },

      clearAuth: () => {
        set({
          accessToken: null,
          userId: null,
          pinVerified: false,
          isAuthenticated: false,
        });
      },
    }),
    {
      name: 'auth-storage', // localStorage key
      // pinVerified는 세션 메모리에만 보관 — 앱 재시작 시 항상 PIN 재확인 강제
      partialize: (state) => ({
        accessToken: state.accessToken,
        userId: state.userId,
        isAuthenticated: state.isAuthenticated,
        // pinVerified: 저장하지 않음 (기본값 false로 초기화됨)
      }),
    }
  )
);

