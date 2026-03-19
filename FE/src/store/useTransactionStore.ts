import { create } from "zustand";
import { fetchTransactions, type TransactionType } from "@/services/transactionService";

interface TransactionState {
  transactions: TransactionType[];
  isLoading: boolean;
  fetchData: (accountId?: string) => Promise<void>;
  confirmTransaction: (id: string, targetCategory: string) => void;
}

export const useTransactionStore = create<TransactionState>((set) => ({
  transactions: [],
  isLoading: false,

  fetchData: async (accountId?: string) => {
    set({ isLoading: true });
    try {
      const data = await fetchTransactions(accountId);
      set({ transactions: data, isLoading: false });
    } catch (error) {
      console.error("fetchTransactions failed:", error);
      set({ isLoading: false });
    }
  },

  confirmTransaction: (_id: string, _targetCategory: string) => {
    // Legacy classification logic - disabled for Phase 1-2 as it's not in the new flowchart
  }
}));
