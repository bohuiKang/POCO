import { create } from "zustand";

export type SalaryFlowStep = "NONE" | "START" | "SURPLUS" | "BUDGET" | "DONE";

interface SalaryFlowState {
  currentStep: SalaryFlowStep;
  isSalaryReceived: boolean;
  
  // Actions
  startFlow: () => void;
  completeSurplus: () => void;
  completeBudget: () => void;
  resetFlow: () => void;
  setSalaryReceived: (received: boolean) => void;
}

export const useSalaryFlowStore = create<SalaryFlowState>((set) => ({
  currentStep: "NONE",
  isSalaryReceived: false,

  startFlow: () => set({ currentStep: "START" }),
  
  completeSurplus: () => set({ currentStep: "BUDGET" }),
  
  completeBudget: () => set({ currentStep: "DONE" }),
  
  resetFlow: () => set({ currentStep: "NONE", isSalaryReceived: false }),
  
  setSalaryReceived: (received) => set({ isSalaryReceived: received }),
}));
