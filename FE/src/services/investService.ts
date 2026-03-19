export type AssetType = "STOCK" | "ETF" | "CASH";

export interface Stock {
  id: string;
  name: string;
  ticker: string;
  currentPrice: number;
  changeRate: number;
  type: AssetType;
}

export interface Holding {
  stock: Stock;
  quantity: number;
  purchasePrice: number;
}

export interface SurplusAsset {
  categoryId: string;
  categoryName: string;
  amount: number;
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
    totalAsset: 15420000,
    totalProfitAmount: 320000,
    totalProfitRate: 2.1,
    buyingPower: 1200000,
    holdings: [
      { 
        stock: { id: "s1", name: "애플", ticker: "AAPL", currentPrice: 175.2, changeRate: 1.5, type: "STOCK" }, 
        quantity: 15,
        purchasePrice: 168.5
      },
      { 
        stock: { id: "s2", name: "TIGER 미국S&P500", ticker: "360750", currentPrice: 15200, changeRate: 0.8, type: "ETF" }, 
        quantity: 100,
        purchasePrice: 14500
      },
      { 
        stock: { id: "s3", name: "삼성전자", ticker: "005930", currentPrice: 78000, changeRate: -0.2, type: "STOCK" }, 
        quantity: 50,
        purchasePrice: 79500
      },
    ]
  }), 700));
};

export const fetchWatchlist = async (): Promise<Stock[]> => {
  return new Promise(resolve => setTimeout(() => resolve([
    { id: "s4", name: "테슬라", ticker: "TSLA", currentPrice: 180.5, changeRate: -2.3, type: "STOCK" },
    { id: "s5", name: "엔비디아", ticker: "NVDA", currentPrice: 850.3, changeRate: 4.1, type: "STOCK" },
    { id: "s6", name: "KODEX 200", ticker: "069500", currentPrice: 35400, changeRate: 0.5, type: "ETF" },
  ]), 700));
};

export const fetchSurplusAssets = async (): Promise<SurplusAsset[]> => {
  return new Promise(resolve => setTimeout(() => resolve([
    { categoryId: "cat1", categoryName: "식비", amount: 45000 },
    { categoryId: "cat2", categoryName: "생활", amount: 120000 },
    { categoryId: "cat3", categoryName: "쇼핑", amount: 32000 },
  ]), 600));
};

export const linkSecuritiesAccount = async (bankName: string): Promise<boolean> => {
  console.log(`Linking account from ${bankName}...`);
  return new Promise(resolve => setTimeout(() => resolve(true), 1500));
};
