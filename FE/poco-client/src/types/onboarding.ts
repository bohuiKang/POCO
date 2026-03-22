export type OnboardingStatus = 'PENDING' | 'CERTIFICATE_ISSUED' | 'MYDATA_CONNECTED' | 'COMPLETED';

export interface OnboardingStatusResponse {
  userId: number;
  onboardingStatus: OnboardingStatus;
  certificateIssued: boolean;
  mydataConnected: boolean;
  initialBudgetConfigured: boolean;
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
}

export interface MyDataConnectionRequest {
  institutionCode: string;
  // ... other required fields for MyData
}

export interface BudgetConfig {
  yearMonth: string; // e.g., '2023-10'
  amount: number;
}
