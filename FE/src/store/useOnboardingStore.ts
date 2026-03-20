import { create } from 'zustand';

interface OnboardingState {
  profile: {
    name: string;
    birthDate: string; // YYYYMMDD
    genderDigit: string; // 1-digit for 7th registration number digit
    phone: string;
    carrier: string;
  };
  isOneWonVerified: boolean;
  tempPin: string;
  setProfile: (profile: Partial<OnboardingState['profile']>) => void;
  setOneWonVerified: (verified: boolean) => void;
  setTempPin: (pin: string) => void;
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
  setProfile: (newProfile) =>
    set((state) => ({ profile: { ...state.profile, ...newProfile } })),
  setOneWonVerified: (verified) => set({ isOneWonVerified: verified }),
  setTempPin: (pin) => set({ tempPin: pin }),
  resetOnboarding: () => set({
    profile: { name: '', birthDate: '', genderDigit: '', phone: '', carrier: '' },
    isOneWonVerified: false,
    tempPin: ''
  }),
}));
