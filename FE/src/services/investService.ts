import type { CandlePoint } from '@/hooks/useStockWebSocket';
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

export const fetchAIRecommendations = async (): Promise<Stock[]> => {
  const allEtfs: Stock[] = [
    { id: "e1", name: "TIGER 미국나스닥100", ticker: "133690", currentPrice: 112000, changeRate: 1.2, type: "ETF" },
    { id: "e2", name: "KODEX 200", ticker: "069500", currentPrice: 35400, changeRate: 0.5, type: "ETF" },
    { id: "e3", name: "ACE 미국S&P500", ticker: "360750", currentPrice: 15200, changeRate: 0.8, type: "ETF" },
    { id: "e4", name: "SOL 미국배당다우존스", ticker: "446770", currentPrice: 10500, changeRate: -0.1, type: "ETF" },
    { id: "e5", name: "TIGER 미국필라델피아반도체", ticker: "381170", currentPrice: 18500, changeRate: 2.1, type: "ETF" },
    { id: "e6", name: "KODEX 미국달러선물", ticker: "261240", currentPrice: 13500, changeRate: 0.3, type: "ETF" },
  ];
  
  // Randomly shuffle and pick 3
  const shuffled = [...allEtfs].sort(() => 0.5 - Math.random());
  return new Promise(resolve => setTimeout(() => resolve(shuffled.slice(0, 3)), 800));
};

// export const fetchStockHistory = async (_stockId: string): Promise<any[]> => {
//   // Mock candle data (50 candles)
//   const data: any[] = [];
//   let prevClose = 100;
//   for (let i = 0; i < 50; i++) {
//     const open = prevClose + (Math.random() - 0.5) * 5;
//     const close = open + (Math.random() - 0.5) * 5;
//     const high = Math.max(open, close) + Math.random() * 2;
//     const low = Math.min(open, close) - Math.random() * 2;
//     data.push({
//       time: new Date(Date.now() - (50 - i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
//       open,
//       high,
//       low,
//       close,
//       volume: Math.floor(Math.random() * 1000000)
//     });
//     prevClose = close;
//   }
//   return new Promise(resolve => setTimeout(() => resolve(data), 600));
// };

export const fetchStockHistory = async (ticker: string): Promise<CandlePoint[]> => {
  try {
    const res = await fetch(`http://localhost:8000/history/${ticker}`);
    if (!res.ok) return [];
    const data = await res.json();
    return data.history.map((item: any) => ({
      time:  item.time,
      open:  item.open,
      high:  item.high,
      low:   item.low,
      close: item.close,
      MA5:   item.MA5  ? Number(item.MA5)  : null,
      MA20:  item.MA20 ? Number(item.MA20) : null,
      MA60:  item.MA60 ? Number(item.MA60) : null,
    }));
  } catch {
    return [];
  }
};