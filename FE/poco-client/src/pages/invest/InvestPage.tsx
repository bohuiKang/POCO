import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TrendingUp, ShieldCheck, ArrowRightLeft, BarChart3, Wallet } from 'lucide-react';
import { useInvestStore } from '@/store/useInvestStore';
import { useAuthStore } from '@/store/useAuthStore';
import PageContainer from '@/components/common/PageContainer';
import { EtfCard } from '@/components/poco/invest/EtfCard';
import { HoldingItem } from '@/components/poco/invest/HoldingItem';
import { OrderSheet } from '@/components/poco/invest/OrderSheet';
import type { EtfProduct, InvestmentHolding } from '@/services/investService';
import { investService } from '@/services/investService';
import PinPad from '@/components/common/PinPad';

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

// ─── PIN 바텀시트 ────────────────────────────────────────────────────────────
function PinSheet({ onClose, onComplete, error }: {
  onClose: () => void;
  onComplete: (pin: string) => void;
  error: string | null;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      {/* 딤 배경 */}
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      {/* 시트 */}
      <div className="relative w-full max-w-[430px] bg-white rounded-t-3xl pt-6 pb-8 shadow-2xl animate-in slide-in-from-bottom-4 duration-300">
        {/* 핸들 바 */}
        <div className="w-10 h-1 bg-slate-200 rounded-full mx-auto mb-5" />
        <div className="text-center px-6 mb-4">
          <h2 className="text-lg font-black text-foreground">PIN 인증</h2>
          <p className="text-sm text-slate-400 mt-1">증권 계좌 연동을 위해 PIN을 입력해주세요</p>
          {error && <p className="text-sm text-red-500 font-semibold mt-2">{error}</p>}
        </div>
        <PinPad onComplete={onComplete} mode="verify" />
      </div>
    </div>
  );
}

// ─── 계좌 연동 화면 ───────────────────────────────────────────────────────────
function ConnectScreen() {
  const [showPin, setShowPin] = useState(false);
  const { connectAccount, isLoading, error, reset } = useInvestStore();

  const handlePinComplete = async (pin: string) => {
    try {
      await connectAccount(pin);
      if (!useInvestStore.getState().error) {
        setShowPin(false); // 에러가 없을 때만 닫음
      }
    } catch (e) {
      // 에러 발생 시 상태에 의존
    }
  };

  // 증권 계좌가 없는 에러 (개설 안내 모달)
  if (error && error.includes('증권 계좌가 없습니다')) {
    return (
      <PageContainer className="flex-1 gap-8 items-center justify-center animate-in fade-in duration-300">
        <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4">
          <ShieldCheck className="w-10 h-10 text-slate-300" />
        </div>
        <div className="text-center space-y-4">
          <h2 className="text-2xl font-black text-foreground">증권 계좌 개설 필요</h2>
          <p className="text-sm text-slate-500 leading-relaxed max-w-[250px] mx-auto">
            {error}
          </p>
        </div>
        <button
          onClick={() => {
            reset();
            setShowPin(false);
          }}
          className="w-full mt-8 h-14 rounded-2xl font-bold bg-slate-900 text-white active:scale-95 transition-all"
        >
          확인하고 돌아가기
        </button>
      </PageContainer>
    );
  }

  return (
    <>
      <PageContainer className="flex-1 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="flex-1 flex flex-col items-center justify-center text-center gap-8">
          {/* 아이콘 */}
          <div className="relative">
            <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center animate-pulse">
              <TrendingUp className="w-12 h-12 text-primary" />
            </div>
            <div className="absolute -bottom-2 -right-2 bg-white p-2 rounded-xl shadow-lg">
              <ShieldCheck className="w-6 h-6 text-green-500" />
            </div>
          </div>

          <div className="space-y-3">
            <h1 className="text-2xl font-black text-foreground leading-tight">
              잠자는 돈을 깨워<br />자산을 불려 보세요
            </h1>
            <p className="text-slate-500 text-sm leading-relaxed">
              증권 계좌를 연결하면 남은 예산을<br />
              ETF 투자 원금으로 전환할 수 있습니다.
            </p>
          </div>

          {/* 혜택 */}
          <div className="w-full grid grid-cols-1 gap-3">
            {[
              { icon: <ArrowRightLeft className="w-5 h-5 text-primary" />, title: '잉여 자산 자동 투자', sub: '남은 예산을 클릭 한 번으로 ETF 투자' },
              { icon: <BarChart3 className="w-5 h-5 text-primary" />, title: 'AI ETF 추천', sub: '시장 지표를 분석한 최적의 ETF 제안' },
            ].map((f) => (
              <div key={f.title} className="flex items-center gap-4 p-4 bg-slate-50 rounded-3xl">
                <div className="w-10 h-10 bg-white rounded-2xl shadow-sm flex items-center justify-center shrink-0">
                  {f.icon}
                </div>
                <div>
                  <p className="text-sm font-bold text-foreground">{f.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{f.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={() => {
            useInvestStore.getState().reset(); // 새 연결 시도마다 에러 초기화 
            setShowPin(true);
          }}
          disabled={isLoading}
          className="w-full h-16 rounded-3xl font-bold text-white flex items-center justify-center gap-2 active:scale-95 transition-all"
          style={{ background: 'linear-gradient(135deg, #6366f1, #818cf8)' }}
        >
          {isLoading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <TrendingUp className="w-5 h-5" />
              증권 계좌 연결하고 시작하기
            </>
          )}
        </button>
      </PageContainer>

      {/* PIN 바텀시트 */}
      {showPin && (
        <PinSheet
          onClose={() => setShowPin(false)}
          onComplete={handlePinComplete}
          error={error}
        />
      )}
    </>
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
              <span className="text-[11px] font-black uppercase tracking-wider">Securities Linked</span>
            </div>
            <div className="bg-slate-900 rounded-3xl p-6 text-white">
              <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mb-1">
                예수금 (Cash Balance)
              </p>
              <p className="text-3xl font-black">
                <RollingNumber value={account.cashBalance} />
                <span className="text-lg font-semibold ml-1">원</span>
              </p>
              <p className="text-xs text-slate-500 mt-2">{account.accountNo}</p>
            </div>
          </section>
        )}

        {/* AI ETF 추천 */}
        <section>
          <div className="flex items-center gap-2 mb-2">
            <h2 className="text-lg font-bold text-foreground">AI 추천 ETF</h2>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-primary/10 text-primary">
              AI
            </span>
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
