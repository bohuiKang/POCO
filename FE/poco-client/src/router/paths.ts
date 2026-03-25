export const PATHS = {
  SPLASH: '/',
  AUTH: {
    LOGIN: '/login',
    SIGNUP: '/signup',
  },
  ONBOARDING: '/onboarding',
  HOME: '/home',
  ASSET: {
    ROOT: '/asset',
    DETAIL: (id: string) => `/asset/${id}`,
  },
  BUDGET: '/budget',
  REPORT: '/report',
  INVEST: '/invest',
  MY: '/my',
  TRANSACTION: '/transaction',
  NOTIFICATION: '/notification',
  CARD_RECOMMENDATION: '/card-recommendation',
  ACCOUNT: {
    DETAIL: (id: string | number) => `/account/${id}`,
  },
} as const;
