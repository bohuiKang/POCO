import apiClient from '@/lib/apiClient';
import type { StockHistory } from '@/types/invest';

// ─── 타입 정의 ───────────────────────────────────────────────────────────────

export interface EtfProduct {
  etfProductId: number;
  ticker: string;
  productName: string;
  market: string;
  assetClass: string;
  currentPrice: number;
  priceChangeRate: number;
  rsi14?: number;
}

export interface InvestmentAccount {
  investmentAccountId: number;
  accountNo: string;
  status: string;
  cashBalance: number;
}

export interface InvestmentHolding {
  holdingId: number;
  etfProductId: number;
  ticker: string;
  productName: string;
  quantity: number;
  averageBuyPrice: number;
}

export interface InvestmentOrder {
  investmentOrderId: number;
  investmentAccountId: number;
  etfProductId: number;
  orderType: 'BUY' | 'SELL';
  quantity: number;
  price: number;
  totalAmount: number;
  orderStatus: string;
  orderedAt: string;
}

export interface CreateConnectionRequest {
  brokerCode: string;
  accountAlias: string;
  verificationToken: string;
}

export interface PlaceOrderRequest {
  investmentAccountId: number;
  etfProductId: number;
  orderType: 'BUY' | 'SELL';
  quantity: number;
  price: number;
  certificatePin: string;
}

export interface VerifyPinResponse {
  certificateId: number;
  certificateStatus: string;
  accessToken: string;
  refreshToken: string;
  verificationToken: string | null;
}

// ─── API 함수 ────────────────────────────────────────────────────────────────

export const investService = {
  /** ETF 랜덤 추천 목록 (limit 개수) */
  getRecommendations: async (limit = 3): Promise<EtfProduct[]> => {
    const res = await apiClient.get<EtfProduct[]>(
      `/v1/etf-products/recommend?limit=${limit}`
    );
    return res.data;
  },

  /** 내 증권 계좌 목록 */
  getInvestmentAccounts: async (userId: number): Promise<{ items: InvestmentAccount[] }> => {
    const res = await apiClient.get<{ items: InvestmentAccount[] }>(
      `/v1/users/${userId}/investment-accounts`
    );
    return res.data;
  },

  /** 증권 계좌 연동 상태 조회 */
  getConnectionStatus: async (userId: number): Promise<{ items: unknown[] }> => {
    const res = await apiClient.get<{ items: unknown[] }>(
      `/v1/users/${userId}/investment-account-connections`
    );
    return res.data;
  },

  /** 증권 계좌 연동 생성 (verificationToken 필요) */
  createConnection: async (userId: number, body: CreateConnectionRequest): Promise<void> => {
    await apiClient.post(`/v1/users/${userId}/investment-account-connections`, body);
  },

  /** 보유 ETF 목록 (ticker + productName 포함) */
  getHoldings: async (investmentAccountId: number): Promise<InvestmentHolding[]> => {
    const res = await apiClient.get<InvestmentHolding[]>(
      `/v1/investment-accounts/${investmentAccountId}/holdings`
    );
    return res.data;
  },

  /** ETF 매수 / 매도 주문 */
  placeOrder: async (body: PlaceOrderRequest): Promise<InvestmentOrder> => {
    const res = await apiClient.post<InvestmentOrder>('/v1/investment-orders', body);
    return res.data;
  },

  /** PIN 검증 + verificationToken 발급 */
  verifyPin: async (userId: number, pin: string, targetAction: string): Promise<VerifyPinResponse> => {
    const res = await apiClient.post<VerifyPinResponse>(
      `/v1/users/${userId}/certificates/verifications`,
      { pin, targetAction }
    );
    return res.data;
  },

  /** 증권 계좌 예수금 동기화 (탭 진입 시 호출) */
  syncInvestmentBalance: async (userId: number): Promise<void> => {
    await apiClient.post(`/v1/users/${userId}/investment-accounts/sync`);
  },
};

// ─── 종목 히스토리 조회 (Python 서버) ───────────────────────────
export const fetchStockHistory = async (stockCode: string): Promise<StockHistory> => {
  const res = await fetch(`/invest-api/history/${stockCode}`);
  if (!res.ok) throw new Error(`히스토리 조회 실패: ${stockCode}`);
  return res.json();
};
