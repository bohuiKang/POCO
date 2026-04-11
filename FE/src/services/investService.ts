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

/** TODO: 투자 서버 실제 API 연동 필요 */
export const fetchInvestPortfolio = async (): Promise<Portfolio | null> => {
  return null;
};

/** TODO: 관심종목 실제 API 연동 필요 */
export const fetchWatchlist = async (): Promise<Stock[]> => {
  return [];
};

/** TODO: 잉여자산 실제 API 연동 필요 */
export const fetchSurplusAssets = async (): Promise<SurplusAsset[]> => {
  return [];
};

/** TODO: 증권계좌 연동 실제 API 연동 필요 */
export const linkSecuritiesAccount = async (_bankName: string): Promise<boolean> => {
  return false;
};

/** TODO: AI 추천 종목 실제 API 연동 필요 */
export const fetchAIRecommendations = async (): Promise<Stock[]> => {
  return [];
};

/** 실제 API: 주식 캔들 히스토리 조회 (투자 서버 - Python) */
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