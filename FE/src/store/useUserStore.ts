import { create } from "zustand";
import type { UserProfile } from "@/types/user";
import { fetchUserInfo, type UserInfo } from "@/services/userService";

interface UserState {
  profile: UserProfile | null;
  user: UserInfo | null;
  isLoading: boolean;
  setProfile: (profile: UserProfile) => void;
  clearProfile: () => void;
  fetchUser: () => Promise<void>;
}

export const useUserStore = create<UserState>((set, get) => ({
  profile: null,
  user: null,
  isLoading: false,

  setProfile: (profile) => set({ profile }),
  clearProfile: () => set({ profile: null, user: null }),

  fetchUser: async () => {
    if (get().user || get().isLoading) return;

    set({ isLoading: true });
    try {
      const data = await fetchUserInfo();
      set({ user: data, isLoading: false });
    } catch (error) {
      console.error("fetchUser failed:", error);
      set({ isLoading: false });
    }
  },
}));
