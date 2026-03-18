import { create } from "zustand";
import { fetchMyAccounts, type Account } from "@/services/accountService";

interface AccountState {
  accounts: Account[];
  isLoading: boolean;
  fetchAccounts: () => Promise<void>;
}

export const useAccountStore = create<AccountState>((set, get) => ({
  accounts: [],
  isLoading: false,

  fetchAccounts: async () => {
    // 이미 데이터가 있거나 로딩 중이면 중복 호출 방지
    if (get().accounts.length > 0 || get().isLoading) return;

    set({ isLoading: true });
    try {
      const data = await fetchMyAccounts();
      set({ accounts: data, isLoading: false });
    } catch (error) {
      console.error("fetchAccounts failed:", error);
      set({ isLoading: false });
    }
  },
}));
