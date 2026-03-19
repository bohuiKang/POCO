export interface TransactionType {
  id: string;
  name: string;
  amount: number;
  date: string;
  category: string;
  type: "in" | "out";
  confirmed: boolean;
}

export const fetchTransactions = async (_accountId?: string): Promise<TransactionType[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        { id: "tx_1", name: "스타벅스 강남점", amount: -5500, date: "03.12", category: "식비", type: "out", confirmed: true },
        { id: "tx_2", name: "쿠팡 온라인결제", amount: -32000, date: "03.11", category: "미분류", type: "out", confirmed: false },
        { id: "tx_3", name: "배달의민족", amount: -18000, date: "03.11", category: "식비", type: "out", confirmed: true },
        { id: "tx_4", name: "급여입금", amount: 3500000, date: "03.10", category: "수입", type: "in", confirmed: true },
        { id: "tx_5", name: "무신사 스토어", amount: -54000, date: "03.09", category: "미분류", type: "out", confirmed: false },
      ]);
    }, 500);
  });
};
