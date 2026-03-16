// App State Store
export type Screen =
  // Onboarding (1-11)
  | 'welcome'
  | 'profile-input'
  | 'pin-setup'
  | 'terms-agreement'
  | 'account-selection'
  | 'auth-method'
  | 'auth-confirm'
  | 'loading'
  | 'additional-info-1'
  | 'additional-info-2'
  | 'mydata-complete'
  // Budget Setup (12-16)
  | 'budget-input'
  | 'budget-recommendation'
  | 'category-ratio'
  | 'budget-edit'
  | 'peer-comparison'
  // Main (17-21)
  | 'home'
  | 'transaction-detail'
  | 'transaction-tabs'
  | 'transaction-category'
  // Reports (22-26)
  | 'report'
  | 'report-detail'
  | 'next-budget-suggestion'
  | 'budget-adjustment-reason'
  | 'adjusted-budget'
  // Card Recommendation (27-29)
  | 'card-recommendation-intro'
  | 'card-recommendation-result'
  | 'card-detail-sheet'
  // Budget Alert (30-33)
  | 'budget-alert-modal'
  | 'home-highlighted'
  | 'budget-reallocation'
  | 'budget-comparison'
  // Securities (34-40)
  | 'securities-empty'
  | 'securities-input-1'
  | 'securities-input-2'
  | 'securities-complete'
  | 'securities-list'
  | 'etf-recommendation'
  | 'etf-detail';

export interface AppState {
  currentScreen: Screen;
  userName: string;
  pin: string;
  linkedAccounts: number;
  salary: number;
  payDay: number;
  budget: {
    food: number;
    living: number;
    leisure: number;
    emergency: number;
  };
  selectedBank: string | null;
  selectedAuthMethod: string | null;
}

export const initialState: AppState = {
  currentScreen: 'welcome',
  userName: '김토스',
  pin: '',
  linkedAccounts: 6,
  salary: 3500000,
  payDay: 25,
  budget: {
    food: 600000,
    living: 800000,
    leisure: 400000,
    emergency: 300000,
  },
  selectedBank: null,
  selectedAuthMethod: null,
};
