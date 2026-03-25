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
  INVEST: {
    ROOT: '/invest',
    DETAIL: (stockCode: string) => `/invest/${stockCode}`,
  },
  MY: '/my',
  TRANSACTION: '/transaction',
  NOTIFICATION: '/notification',
  CARD_RECOMMENDATION: '/card-recommendation',
  ACCOUNT: {
    DETAIL: (id: string | number) => `/account/${id}`,
  },
} as const;
