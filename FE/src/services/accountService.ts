export interface Account {
  id: string;
  bankName: string;
  accountName: string;
  accountNumberMasked: string;
  balance: number;
  isPrimary: boolean;
}

export const fetchMyAccounts = async (): Promise<Account[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        {
          id: "acc_1",
          bankName: "KB국민",
          accountName: "KB국민 주거래통장",
          accountNumberMasked: "110-***-1234",
          balance: 1250000,
          isPrimary: true,
        },
        {
          id: "acc_2",
          bankName: "신한",
          accountName: "신한 Deep Dream",
          accountNumberMasked: "110-***-5678",
          balance: 350000,
          isPrimary: false,
        },
      ]);
    }, 600);
  });
};
