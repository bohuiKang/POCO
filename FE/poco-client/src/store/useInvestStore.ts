import { create } from 'zustand';
import { investService } from '@/services/investService';
import { onboardingService } from '@/services/onboardingService';
import type {
  EtfProduct,
  InvestmentAccount,
  InvestmentHolding,
  PlaceOrderRequest,
} from '@/services/investService';
import { useAuthStore } from '@/store/useAuthStore';

interface InvestState {
  // 상태
  isLinked: boolean;
  isLoading: boolean;
  isOrdering: boolean;
  accounts: InvestmentAccount[];
  recommendations: EtfProduct[];
  holdings: InvestmentHolding[];
  activeAccountId: number | null;
  error: string | null;

  // 액션
  fetchInvestData: () => Promise<void>;
  connectAccount: (pin: string) => Promise<void>;
  placeOrder: (req: PlaceOrderRequest) => Promise<void>;
  reset: () => void;
}

export const useInvestStore = create<InvestState>((set, get) => ({
  isLinked: false,
  isLoading: true,  // 마운트 즉시 ConnectScreen이 뜨는 타이밍 버그 방지 — fetchInvestData 완료 후 false로 설정
  isOrdering: false,
  accounts: [],
  recommendations: [],
  holdings: [],
  activeAccountId: null,
  error: null,

  /** 투자 데이터 전체 로드 (연동 여부 확인 포함) */
  fetchInvestData: async () => {
    const userId = useAuthStore.getState().userId;
    if (!userId) return;
    set({ isLoading: true, error: null });

    try {
      // 1. 계좌 연동 상태 확인
      const connectionRes = await investService.getConnectionStatus(userId);
      const isLinked = (connectionRes.items?.length ?? 0) > 0;

      if (!isLinked) {
        set({ isLinked: false, isLoading: false });
        return;
      }

      // 2. 증권 계좌 목록
      const accountRes = await investService.getInvestmentAccounts(userId);
      const accounts = accountRes.items ?? [];
      const activeAccountId = accounts[0]?.investmentAccountId ?? null;

      // 3. ETF 추천 + 보유 목록 (병렬)
      const [recs, holdings] = await Promise.all([
        investService.getRecommendations(3),
        activeAccountId
          ? investService.getHoldings(activeAccountId)
          : Promise.resolve([] as InvestmentHolding[]),
      ]);

      set({
        isLinked: true,
        accounts,
        activeAccountId,
        recommendations: recs,
        holdings,
        isLoading: false,
      });
    } catch (err) {
      console.error('fetchInvestData failed:', err);
      set({ isLoading: false, error: '투자 정보를 불러오지 못했습니다.' });
    }
  },

  /** 증권 계좌 연동 (PIN 검증 → verificationToken → createConnection) */
  connectAccount: async (pin: string) => {
    const userId = useAuthStore.getState().userId;
    if (!userId) return;
    set({ isLoading: true, error: null });

    try {
      // 0. bank_integration 마이데이터 계좌 중 증권계좌가 있는지 확인
      const myAccountsRes = await onboardingService.getAccounts(userId);
      const accountsList = myAccountsRes?.items || myAccountsRes?.data?.items || [];
      const SECURITIES_BANK_CODES = [
        '209', // 유안타증권
        '218', // KB증권(구 현대증권)
        '225', // IBK투자증권
        '227', // KTB투자증권
        '238', // 미래에셋증권
        '240', // 삼성증권
        '243', // 한국투자증권
        '247', // NH투자증권
        '261', // 교보증권
        '262', // 하이투자증권
        '263', // 현대차증권
        '264', // 키움증권
        '265', // 이베스트투자증권
        '266', // SK증권
        '267', // 대신증권
        '269', // 한화투자증권
        '270', // 하나증권
        '271', // 토스증권
        '278', // 신한투자증권
        '279', // DB금융투자
        '280', // 유진투자증권
        '287', // 메리츠증권
        '290', // KB증권
        '291', // 코리아에셋투자증권
        '292', // 카카오페이증권
        'SANDBOX',
      ];
      const hasSecuritiesAccount = accountsList.some(
        (acc: any) =>
          SECURITIES_BANK_CODES.includes(acc.bankCode) ||
          acc.accountTypeName?.includes('증권') ||
          acc.accountTypeCode === 'S'
      );

      if (!hasSecuritiesAccount) {
        set({
          isLoading: false,
          error: '증권 계좌가 없습니다. 증권 계좌를 개설해주세요.',
        });
        return;
      }

      // 1. PIN 검증 → verificationToken 발급
      const pinRes = await investService.verifyPin(userId, pin, 'INVEST_CONNECTION');
      if (!pinRes.verificationToken) throw new Error('verificationToken 발급 실패');

      // 2. 계좌 연동 생성
      await investService.createConnection(userId, {
        brokerCode: 'SANDBOX',
        accountAlias: '내 POCO 투자계좌',
        verificationToken: pinRes.verificationToken,
      });

      // 3. 연동 후 데이터 새로고침
      await get().fetchInvestData();
    } catch (err: any) {
      console.error('connectAccount failed:', err);
      const isPinError = err?.response?.data?.code === 'E1001' || err?.response?.status === 401;
      set({ 
        isLoading: false, 
        error: isPinError ? '잘못된 PIN 번호입니다.' : '증권 서버 연동에 실패했습니다. (500)' 
      });
      throw err;
    }
  },

  /** ETF 매수 / 매도 주문 */
  placeOrder: async (req: PlaceOrderRequest) => {
    set({ isOrdering: true, error: null });
    const userId = useAuthStore.getState().userId;
    try {
      await investService.placeOrder(req);
      // 주문 후 계좌(예수금) + 보유 목록 동시 갱신
      const { activeAccountId } = get();
      const [accountRes, holdings] = await Promise.all([
        userId ? investService.getInvestmentAccounts(userId) : Promise.resolve({ items: get().accounts }),
        activeAccountId
          ? investService.getHoldings(activeAccountId)
          : Promise.resolve([] as InvestmentHolding[]),
      ]);
      const accounts = accountRes.items ?? get().accounts;
      set({ accounts, holdings, isOrdering: false });
    } catch (err) {
      console.error('placeOrder failed:', err);
      set({ isOrdering: false, error: '주문에 실패했습니다.' });
      throw err;
    }
  },

  reset: () =>
    set({
      isLinked: false,
      isLoading: false,
      isOrdering: false,
      accounts: [],
      recommendations: [],
      holdings: [],
      activeAccountId: null,
      error: null,
    }),
}));
