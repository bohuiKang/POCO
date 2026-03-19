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
          bankName: "카카오뱅크",
          accountName: "주거래통장(체크카드)",
          accountNumberMasked: "1212-1212-1111",
          balance: 55100,
          isPrimary: true,
        },
      ]);
    }, 600);
  });
};
