export interface Stock {
  id: string;
  name: string;
  ticker: string;
  currentPrice: number;
  changeRate: number;
}
export interface Holding {
  stock: Stock;
  quantity: number;
}
export interface Portfolio {
  totalAsset: number;
  totalProfitAmount: number;
  totalProfitRate: number;
  buyingPower: number;
  holdings: Holding[];
}

export const fetchInvestPortfolio = async (): Promise<Portfolio> => {
  return new Promise(resolve => setTimeout(() => resolve({
    totalAsset: 15400000,
    totalProfitAmount: 320000,
    totalProfitRate: 2.1,
    buyingPower: 1200000,
    holdings: [
      { stock: { id: "s1", name: "애플", ticker: "AAPL", currentPrice: 175.2, changeRate: 1.5 }, quantity: 15 },
      { stock: { id: "s2", name: "삼성전자", ticker: "005930", currentPrice: 82000, changeRate: -0.2 }, quantity: 50 },
    ]
  }), 700));
};

export const fetchWatchlist = async (): Promise<Stock[]> => {
  return new Promise(resolve => setTimeout(() => resolve([
    { id: "s3", name: "테슬라", ticker: "TSLA", currentPrice: 180.5, changeRate: -2.3 },
    { id: "s4", name: "엔비디아", ticker: "NVDA", currentPrice: 850.3, changeRate: 4.1 },
  ]), 700));
};
