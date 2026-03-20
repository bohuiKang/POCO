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
        {
          id: "acc_2",
          bankName: "토스뱅크",
          accountName: "모임 통장",
          accountNumberMasked: "1000-0101-2222",
          balance: 1250000,
          isPrimary: false,
        },
        {
          id: "acc_3",
          bankName: "신한은행",
          accountName: "청년 저축 통장",
          accountNumberMasked: "110-123-456789",
          balance: 4850000,
          isPrimary: false,
        },
      ]);
    }, 600);
  });
};
