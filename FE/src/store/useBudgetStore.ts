import { create } from 'zustand';

interface BudgetState {
  salary: number;
  salaryDay: string;
  expectedExpense: number;
  setSalary: (salary: number) => void;
  setSalaryDay: (day: string) => void;
  setExpectedExpense: (expense: number) => void;
}

export const useBudgetStore = create<BudgetState>((set) => ({
  salary: 3500000, // 기본 MOCK 데이터
  salaryDay: "25",
  expectedExpense: 2100000,
  setSalary: (salary) => set({ salary }),
  setSalaryDay: (salaryDay) => set({ salaryDay }),
  setExpectedExpense: (expectedExpense) => set({ expectedExpense }),
}));
