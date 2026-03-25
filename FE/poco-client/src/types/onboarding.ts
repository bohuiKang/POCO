export type OnboardingStatus = 'PENDING' | 'CERTIFICATE_ISSUED' | 'MY_DATA_CONNECTED' | 'SALARY_SET' | 'BUDGET_PROPOSED' | 'COMPLETED';

export interface OnboardingStatusResponse {
  userId: number;
  onboardingStatus: OnboardingStatus;
  certificateIssued: boolean;
  myDataConnected: boolean; // BE 필드명에 맞춤
  budgetInitialized: boolean; // BE 필드명에 맞춤
  identityVerificationId: number | null;
  name: string | null;
  phoneNumber: string | null;
  salaryAmount: number | null;
  salaryDay: number | null;
}

export interface CreateBankAccountVerificationRequest {
  identityVerificationId: number;
  bankCode: string;
  accountNo: string;
  accountHolderName: string;
}

export interface BankAccountVerificationResponse {
  bankAccountVerificationId: number;
}

export interface SubmitBankAccountVerificationRequest {
  verificationCode: string; // 통장 적요 4자리
}

export interface IssueCertificateRequest {
  bankAccountVerificationId: number;
  pin: string;
  pinConfirm: string;
}

export interface MyDataConnectionRequest {
  institutionIds: string[];
  pin: string;
  connectionType: 'MY_DATA';
}

export interface BudgetConfig {
  yearMonth: string; // e.g., '202310'
  totalBudgetAmount: number;
  salaryAmount?: number;
  salaryDay?: number;
  budgetItems: {
    mainCategoryId: number;
    accountId?: number; // 계좌 매핑을 위한 옵셔널 필드
    allocatedAmount: number;
  }[];
}
