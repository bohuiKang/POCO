import { create } from "zustand";
import { fetchAccountsByUserId, type AccountItem } from "@/services/accountService";
import { fetchRecommendedCategories, type BudgetCategory } from "@/services/budgetService";
import { useAuthStore } from "@/store/useAuthStore";

interface AccountState {
  accounts: AccountItem[];
  budgets: BudgetCategory[];
  spentMap: Record<string, number>;
  primaryAccountBalanceThreshold: number;
  isLoading: boolean;
  isBudgetLoading: boolean;
  setPrimaryAccountBalanceThreshold: (amount: number) => void;
  fetchAccounts: () => Promise<void>;
  fetchBudgets: () => Promise<void>;
  updateBudgets: (newBudgets: BudgetCategory[]) => void;
  addBudgetSpent: (category: string, amount: number) => void;
  removeAccount: (accountId: number) => void;
  setPrimaryAccount: (accountId: number) => void;
}

export const useAccountStore = create<AccountState>((set, get) => ({
  accounts: [],
  budgets: [],
  spentMap: {},
  primaryAccountBalanceThreshold: 500000,
  isLoading: false,
  isBudgetLoading: false,

  setPrimaryAccountBalanceThreshold: (amount: number) => set({ primaryAccountBalanceThreshold: amount }),
  removeAccount: (accountId: number) => set((state) => ({ accounts: state.accounts.filter(a => a.id !== accountId) })),
  setPrimaryAccount: (accountId: number) => set((state) => ({
    accounts: state.accounts.map(a => ({
      ...a,
      main: a.id === accountId
    }))
  })),

  fetchAccounts: async () => {
    const userId = useAuthStore.getState().userId;
    if (!userId || get().accounts.length > 0 || get().isLoading) return;
    set({ isLoading: true });
    try {
      const data = await fetchAccountsByUserId(userId);
      set({ accounts: data, isLoading: false });
    } catch (error) {
      console.error("fetchAccounts failed:", error);
      set({ isLoading: false });
    }
  },

  fetchBudgets: async () => {
    if (get().budgets.length > 0 || get().isBudgetLoading) return;
    set({ isBudgetLoading: true });
    try {
      const data = await fetchRecommendedCategories();
      set({ budgets: data, isBudgetLoading: false });
    } catch (error) {
      console.error("fetchBudgets failed:", error);
      set({ isBudgetLoading: false });
    }
  },

  updateBudgets: (newBudgets: BudgetCategory[]) => {
    set({ budgets: newBudgets });
  },

  addBudgetSpent: (category: string, amount: number) => {
    set((state) => {
      const currentSpent = state.spentMap[category] || 0;
      return {
        spentMap: {
          ...state.spentMap,
          [category]: currentSpent + amount,
        }
      };
    });
  }
}));
