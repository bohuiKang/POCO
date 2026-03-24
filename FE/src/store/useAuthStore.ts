import { create } from "zustand";
import { persist } from "zustand/middleware";

interface AuthState {
  token: string | null;
  userId: number | null;
  isAuthenticated: boolean;
  setToken: (token: string) => void;
  setAuth: (token: string, userId: number) => void;
  logout: () => void;
}

/** JWT payload의 sub 클레임에서 userId(number)를 추출합니다. */
export function decodeUserIdFromToken(token: string): number | null {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(base64));
    const sub = payload.sub ?? payload.userId ?? payload.id;
    const parsed = parseInt(String(sub), 10);
    return isNaN(parsed) ? null : parsed;
  } catch {
    return null;
  }
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      userId: null,
      isAuthenticated: false,
      setToken: (token) =>
        set({ token, isAuthenticated: true, userId: decodeUserIdFromToken(token) }),
      setAuth: (token, userId) => set({ token, userId, isAuthenticated: true }),
      logout: () => {
        set({ token: null, userId: null, isAuthenticated: false });
        localStorage.removeItem("auth-storage");
      },
    }),
    {
      name: "auth-storage", // localStorage 키
      partialize: (state) => ({
        token: state.token,
        userId: state.userId,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
