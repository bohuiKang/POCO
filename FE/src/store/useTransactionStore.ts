import { create } from "zustand";
import { fetchTransactions, type TransactionType } from "@/services/transactionService";
import { useAccountStore } from "./useAccountStore";

interface TransactionState {
  transactions: TransactionType[];
  isLoading: boolean;
  fetchData: (accountId?: string) => Promise<void>;
  confirmTransaction: (id: string, targetCategory: string) => void;
}

export const useTransactionStore = create<TransactionState>((set, get) => ({
  transactions: [],
  isLoading: false,

  fetchData: async (accountId?: string) => {
    if (get().transactions.length > 0 || get().isLoading) return;
    set({ isLoading: true });
    try {
      const data = await fetchTransactions(accountId);
      set({ transactions: data, isLoading: false });
    } catch (error) {
      console.error("fetchTransactions failed:", error);
      set({ isLoading: false });
    }
  },

  confirmTransaction: (id: string, targetCategory: string) => {
    const txs = get().transactions;
    const index = txs.findIndex(t => t.id === id);
    if (index === -1) return;
    
    const targetTx = txs[index];
    
    // Sprint 1 Require 3: Guard against already confirmed transactions
    if (targetTx.confirmed) return;

    // Trigger state sync to AccountStore
    if (targetTx.type === 'out') {
      const amountSpent = Math.abs(targetTx.amount);
      useAccountStore.getState().addBudgetSpent(targetCategory, amountSpent);
    }

    const updatedTxs = [...txs];
    updatedTxs[index] = { ...targetTx, category: targetCategory, confirmed: true };

    set({ transactions: updatedTxs });
  }
}));
