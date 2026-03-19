import type { TransactionType } from "@/components/poco/transaction/TransactionList";

export const fetchTransactions = async (_accountId?: string): Promise<TransactionType[]> => {
  // 실제로는 API 호출 (e.g., fetch(`/api/transactions?accountId=${accountId}`))
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        { name: "스타벅스 강남점", amount: -5500, date: "03.12", category: "식비", type: "out", confirmed: true },
        { name: "쿠팡 온라인결제", amount: -32000, date: "03.11", category: "생활", type: "out", confirmed: false },
        { name: "배달의민족", amount: -18000, date: "03.11", category: "식비", type: "out", confirmed: true },
        { name: "급여입금", amount: 3500000, date: "03.10", category: "수입", type: "in", confirmed: true },
      ]);
    }, 500);
  });
};
