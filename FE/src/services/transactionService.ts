export interface TransactionType {
  id: string;
  name: string; // 거래처 또는 상대 계좌명
  amount: number;
  date: string; // "03.12 14:30"
  type: "DEPOSIT" | "WITHDRAWAL" | "TRANSFER";
  balanceAfter: number;
  confirmed: boolean;
}

export const fetchTransactions = async (_accountId?: string): Promise<TransactionType[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        { id: "tx_1", name: "스타벅스 강남점", amount: -5500, date: "03.12 14:30", type: "WITHDRAWAL", balanceAfter: 10000, confirmed: true },
        { id: "tx_2", name: "주거래통장 이체", amount: 15000, date: "03.12 10:15", type: "TRANSFER", balanceAfter: 15500, confirmed: true },
        { id: "tx_3", name: "배달의민족", amount: -18000, date: "03.11 19:20", type: "WITHDRAWAL", balanceAfter: 500, confirmed: true },
        { id: "tx_4", name: "급여분배", amount: 350000, date: "03.10 09:00", type: "TRANSFER", balanceAfter: 18500, confirmed: true },
        { id: "tx_5", name: "이마트몰", amount: -24000, date: "03.09 20:45", type: "WITHDRAWAL", balanceAfter: 0, confirmed: true },
      ]);
    }, 500);
  });
};
