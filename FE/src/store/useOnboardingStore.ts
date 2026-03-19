import { create } from 'zustand';

interface OnboardingState {
  profile: {
    name: string;
    birthDate: string;
    phone: string;
  };
  setProfile: (profile: Partial<OnboardingState['profile']>) => void;
  // TODO: 연동된 계좌, 인증 완료 여부 등 여러 단계를 거칠 때 보존되어야 할 정보 추가
}

export const useOnboardingStore = create<OnboardingState>((set) => ({
  profile: {
    name: '',
    birthDate: '',
    phone: '',
  },
  setProfile: (newProfile) =>
    set((state) => ({ profile: { ...state.profile, ...newProfile } })),
}));
