import { create } from 'zustand';

interface BudgetState {
  salary: number;
  expectedExpense: number;
  setSalary: (salary: number) => void;
}

export const useBudgetStore = create<BudgetState>((set) => ({
  salary: 3500000, // 기본 MOCK 데이터
  expectedExpense: 2100000,
  setSalary: (salary) => set({ salary }),
}));
