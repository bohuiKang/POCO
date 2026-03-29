import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Wallet } from 'lucide-react';
import { useInvestStore } from '@/store/useInvestStore';
import { useAuthStore } from '@/store/useAuthStore';
import PageContainer from '@/components/common/PageContainer';
import { EtfCard } from '@/components/poco/invest/EtfCard';
import { HoldingItem } from '@/components/poco/invest/HoldingItem';
import { OrderSheet } from '@/components/poco/invest/OrderSheet';
import type { EtfProduct, InvestmentHolding } from '@/services/investService';
import { investService } from '@/services/investService';

// ─── 슬롯머신 숫자 컴포넌트 ───────────────────────────────────────────────────
function DigitColumn({ digit }: { digit: number }) {
  return (
    <div className="relative h-[1em] overflow-hidden inline-flex flex-col items-center">
      <div
        className="transition-transform duration-[800ms] ease-[cubic-bezier(0,0,0.2,1)] flex flex-col"
        style={{ transform: `translateY(-${digit * 10}%)` }}
      >
        {[0,1,2,3,4,5,6,7,8,9].map((n) => (
          <span key={n} className="leading-[1em]">{n}</span>
        ))}
      </div>
    </div>
  );
}

function RollingNumber({ value }: { value: number }) {
  const charArray = value.toLocaleString().split('');
  return (
    <span className="inline-flex items-baseline h-[1em] leading-none">
      {charArray.map((char, i) =>
        char === ',' ? (
          <span key={i} className="leading-[1em] opacity-70">,</span>
        ) : (
          <DigitColumn key={i} digit={parseInt(char)} />
        )
      )}
    </span>
  );
}

// ─── 계좌 연동 화면 (개설 필요 안내 전용) ───────────────────────────────────────────────────────────
function ConnectScreen() {
  const { error } = useInvestStore();

  return (
    <PageContainer className="flex-1 gap-8 items-center justify-center animate-in fade-in duration-300">
      <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4">
        <ShieldCheck className="w-10 h-10 text-slate-300" />
      </div>
      <div className="text-center space-y-4">
        <h2 className="text-2xl font-black text-foreground">증권 계좌 개설 필요</h2>
        <p className="text-sm text-slate-500 leading-relaxed max-w-[250px] mx-auto">
          {error || '증권 계좌가 없습니다. 증권 계좌를 개설해주세요.'}
        </p>
      </div>
    </PageContainer>
  );
}


// ─── 메인 InvestPage ────────────────────────────────────────────────────────
export default function InvestPage() {
  const { isLinked, isLoading, recommendations, holdings, accounts, fetchInvestData } =
    useInvestStore();
  const userId = useAuthStore((s) => s.userId);
  const navigate = useNavigate();

  const [orderTarget, setOrderTarget] = useState<{
    etf?: EtfProduct;
    holding?: InvestmentHolding;
    mode: 'BUY' | 'SELL';
  } | null>(null);

  useEffect(() => {
    if (!userId) return;
    // 탭 진입 시마다 sync 호출 → 예수금 최신화 + isLinked 재확인
    // (스윕 이체 직후 연동된 계좌가 보이지 않는 문제, 수동 이체 미반영 문제 해결)
    investService.syncInvestmentBalance(userId)
      .catch(() => { /* sync 실패해도 fetch는 시도 */ })
      .finally(() => { fetchInvestData(); });
  }, [userId]);


  // 1. 미연결
  if (!isLoading && !isLinked) return <ConnectScreen />;

  // 2. 최초 로딩 (데이터가 한 번도 없었던 경우만 스피너)
  if (isLoading && accounts.length === 0) {
    return (
      <PageContainer className="items-center justify-center py-32 gap-4 text-slate-400">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
        <p className="text-sm font-semibold">투자 정보를 불러오는 중...</p>
      </PageContainer>
    );
  }

  // 3. 대시보드
  const account = accounts[0];

  return (
    <>
      <PageContainer className="gap-8 pb-12 animate-in fade-in slide-in-from-bottom-2 duration-500">
        {/* 계좌 요약 */}
        {account && (
          <section>
            <div className="flex items-center gap-2 mb-3 text-primary bg-primary/5 w-fit px-3 py-1.5 rounded-full">
              <ShieldCheck className="w-4 h-4" />
              <span className="text-[11px] font-black">증권 연결됨</span>
            </div>
            <div className="bg-slate-900 rounded-3xl p-6 text-white">
              <p className="text-xs text-slate-400 font-bold mb-1">
                예수금
              </p>
              <p className="text-3xl font-black">
                <RollingNumber value={account.cashBalance} />
                <span className="text-lg font-semibold ml-1">원</span>
              </p>
              <div className="flex items-center justify-between mt-2">
                {account.accountName && (
                  <span className="text-xs text-slate-400 font-bold">{account.accountName}</span>
                )}
                <span className="text-xs text-slate-500 ml-auto">{account.accountNo}</span>
              </div>
            </div>
          </section>
        )}

        {/* AI ETF 추천 */}
        <section>
          <div className="flex items-center gap-2 mb-2">
            <h2 className="text-lg font-bold text-foreground">추천 ETF</h2>
          </div>
          {recommendations.length > 0 ? (
            <div className="bg-white rounded-2xl border border-slate-100 flex flex-col overflow-hidden">
              {recommendations.map((etf, idx) => (
                <div key={etf.etfProductId} className={idx !== 0 ? 'border-t border-slate-100' : ''}>
                  <EtfCard etf={etf} />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-400 text-center py-8">추천 ETF를 불러오는 중...</p>
          )}
        </section>

        {/* 보유 ETF 목록 */}
        <section>
          <h2 className="text-lg font-bold text-foreground mb-2">내 보유 ETF</h2>
          {holdings.length > 0 ? (
            <div className="bg-white rounded-2xl border border-slate-100 flex flex-col overflow-hidden">
              {holdings.map((h, idx) => (
                <div
                  key={h.holdingId}
                  className={`px-4 py-3.5 hover:bg-slate-50 outline-none focus:outline-none active:scale-[0.98] transition-colors cursor-pointer ${idx !== 0 ? 'border-t border-slate-100' : ''}`}
                  onClick={() => navigate(`/invest/${h.ticker}`, { state: { stockCode: h.ticker, stockName: h.productName, etfProductId: h.etfProductId } })}
                >
                  <HoldingItem
                    holding={h}
                    onSell={(holding) => setOrderTarget({ holding, mode: 'SELL' })}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 gap-4">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center">
                <Wallet className="w-8 h-8 text-slate-200" />
              </div>
              <p className="text-sm font-bold text-slate-400">보유한 ETF가 없습니다</p>
            </div>
          )}
        </section>
      </PageContainer>

      {/* 주문 시트 */}
      {orderTarget && (
        <OrderSheet
          etf={orderTarget.etf}
          holding={orderTarget.holding}
          mode={orderTarget.mode}
          onClose={() => setOrderTarget(null)}
        />
      )}
    </>
  );
}
