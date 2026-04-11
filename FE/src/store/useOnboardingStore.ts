import { create } from 'zustand';

interface OnboardingState {
  profile: {
    name: string;
    birthDate: string; // YYYYMMDD
    genderDigit: string; // 1-digit
    phone: string;
    carrier: string;
  };
  isOneWonVerified: boolean;
  tempPin: string;
  selectedInstitutions: string[];
  salaryAmount: number;
  salaryDay: string;
  budgets: { category: string; amount: number; ratio: number }[];
  
  setProfile: (profile: Partial<OnboardingState['profile']>) => void;
  setOneWonVerified: (verified: boolean) => void;
  setTempPin: (pin: string) => void;
  setSelectedInstitutions: (institutions: string[]) => void;
  setSalaryInfo: (amount: number, day: string) => void;
  setBudgets: (budgets: OnboardingState['budgets']) => void;
  resetOnboarding: () => void;
}

export const useOnboardingStore = create<OnboardingState>((set) => ({
  profile: {
    name: '',
    birthDate: '',
    genderDigit: '',
    phone: '',
    carrier: '',
  },
  isOneWonVerified: false,
  tempPin: '',
  selectedInstitutions: [],
  salaryAmount: 0,
  salaryDay: '',
  budgets: [],
  setProfile: (newProfile) =>
    set((state) => ({ profile: { ...state.profile, ...newProfile } })),
  setOneWonVerified: (verified) => set({ isOneWonVerified: verified }),
  setTempPin: (pin) => set({ tempPin: pin }),
  setSelectedInstitutions: (institutions) => set({ selectedInstitutions: institutions }),
  setSalaryInfo: (amount, day) => set({ salaryAmount: amount, salaryDay: day }),
  setBudgets: (budgets) => set({ budgets }),
  resetOnboarding: () => set({
    profile: { name: '', birthDate: '', genderDigit: '', phone: '', carrier: '' },
    isOneWonVerified: false,
    tempPin: '',
    selectedInstitutions: [],
    salaryAmount: 0,
    salaryDay: '',
    budgets: [],
  }),
}));
