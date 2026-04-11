import { create } from 'zustand';

interface AlertState {
  isOpen: boolean;
  message: string;
  resolve: (() => void) | null;
  show: (message: string) => Promise<void>;
  confirm: () => void;
}

export const useAlertStore = create<AlertState>((set, get) => ({
  isOpen: false,
  message: '',
  resolve: null,

  show: (message: string) =>
    new Promise<void>((resolve) => {
      set({ isOpen: true, message, resolve });
    }),

  confirm: () => {
    const { resolve } = get();
    set({ isOpen: false, message: '', resolve: null });
    resolve?.();
  },
}));
