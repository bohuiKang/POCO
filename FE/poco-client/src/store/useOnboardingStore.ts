import { create } from 'zustand';

export type OnboardingStep = 
  | 'TERMS_CONSENT'
  | 'IDENTITY_VERIFICATION'
  | 'SIGNUP'
  | 'ACCOUNT_VERIFICATION'
  | 'PIN_SETUP'
  | 'MYDATA_CONNECTION'
  | 'MYDATA_SYNCING'
  | 'ACCOUNT_SELECTION'
  | 'SALARY_SETUP'
  | 'BUDGET_ANALYSIS'
  | 'BUDGET_REVIEW'
  | 'BUDGET_COMPLETE'
  | 'COMPLETED';

interface OnboardingState {
  currentStep: OnboardingStep;
  
  // 가입 시 필요한 본인인증 완료 식별자
  identityVerificationId: number | null;
  // 인증서(PIN) 발급 시 필요한 계좌인증 완료 식별자
  bankAccountVerificationId: number | null;
  
  // 임시 데이터 (가입 폼 등에 사용)
  tempUser: {
    name: string;
    phoneNumber: string;
  };
  salaryAmount: number | null;

  // Actions
  setStep: (step: OnboardingStep) => void;
  setIdentityVerificationId: (id: number) => void;
  setBankAccountVerificationId: (id: number) => void;
  setTempUser: (name: string, phoneNumber: string) => void;
  setSalaryAmount: (amount: number) => void;
  clearOnboarding: () => void;
}

export const useOnboardingStore = create<OnboardingState>((set) => ({
  currentStep: 'TERMS_CONSENT',
  identityVerificationId: null,
  bankAccountVerificationId: null,
  tempUser: { name: '', phoneNumber: '' },
  salaryAmount: null,

  setStep: (step) => set({ currentStep: step }),
  setIdentityVerificationId: (id) => set({ identityVerificationId: id }),
  setBankAccountVerificationId: (id) => set({ bankAccountVerificationId: id }),
  setTempUser: (name, phoneNumber) => set((state) => ({ tempUser: { ...state.tempUser, name, phoneNumber } })),
  setSalaryAmount: (amount) => set({ salaryAmount: amount }),
  
  clearOnboarding: () => set({
    currentStep: 'TERMS_CONSENT',
    identityVerificationId: null,
    bankAccountVerificationId: null,
    tempUser: { name: '', phoneNumber: '' },
    salaryAmount: null,
  })
}));
