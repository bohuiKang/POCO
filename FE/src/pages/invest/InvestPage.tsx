import { useEffect } from 'react';
import { 
  TrendingUp, 
  Wallet, 
  ArrowRightLeft, 
  ShieldCheck, 
  CircleDollarSign,
  BarChart3
} from 'lucide-react';
import { InvestSummaryCard } from '@/components/poco/invest/InvestSummaryCard';
import { StockItem } from '@/components/poco/invest/StockItem';
import { RecommendationSection } from '@/components/poco/invest/RecommendationSection';
import { useInvestStore } from '@/store/useInvestStore';
import { AmountText } from '@/components/common/AmountText';

export default function InvestPage() {
  const {
    isLinked,
    isLinking,
    portfolio,
    watchlist,
    recommendations,
    isLoading,
    fetchInvestData,
    linkAccount,
  } = useInvestStore();

  useEffect(() => {
    if (isLinked) {
      fetchInvestData();
    }
  }, [isLinked, fetchInvestData]);

  // 1. Linking Entry Screen (Screen 10-1)
  if (!isLinked) {
    return (
      <div className="flex flex-col min-h-[calc(100vh-160px)] px-6 py-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="flex-1 flex flex-col items-center justify-center text-center space-y-8">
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
            <p className="text-muted-foreground text-sm font-medium leading-relaxed">
              증권 계좌를 연결하면 남은 예산을<br />
              자동으로 투자 원금으로 전환할 수 있습니다.
            </p>
          </div>

          <div className="w-full grid grid-cols-1 gap-3 pt-4">
            <div className="flex items-start gap-4 p-5 bg-muted/50 rounded-2xl text-left">
              <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm">
                <ArrowRightLeft className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-bold text-sm">잉여 자산 자동 투자</p>
                <p className="text-[11px] text-muted-foreground">카테고리별 남은 돈을 클릭 한 번으로 투자</p>
              </div>
            </div>
            <div className="flex items-start gap-4 p-5 bg-muted/50 rounded-2xl text-left">
              <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm">
                <BarChart3 className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-bold text-sm">AI 포트폴리오 추천</p>
                <p className="text-[11px] text-muted-foreground">시장 지표를 분석한 최적의 ETF 제안</p>
              </div>
            </div>
          </div>
        </div>

        <button
          onClick={() => linkAccount("POCO 증권")}
          disabled={isLinking}
          className="w-full h-16 bg-primary text-white font-black rounded-2xl shadow-xl shadow-primary/20 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-2 mt-8"
        >
          {isLinking ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <TrendingUp className="w-5 h-5" />
              증권 계좌 연결하고 시작하기
            </>
          )}
        </button>
      </div>
    );
  }

  // 2. Loading State
  if (isLoading || !portfolio) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-slate-400">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mb-4" />
        <p className="font-semibold text-sm">투자 정보를 분석 중입니다...</p>
      </div>
    );
  }

  // 3. Investment Dashboard (Screen 10-3 ~ 10-5)
  return (
    <div className="flex flex-col gap-8 pb-12 animate-in fade-in slide-in-from-bottom-2 duration-500">
      {/* Portfolio Header */}
      <section className="px-1">
        <div className="flex items-center gap-2 mb-4 text-primary bg-primary/5 w-fit px-3 py-1.5 rounded-full">
          <ShieldCheck className="w-4 h-4" />
          <span className="text-[11px] font-black uppercase tracking-wider">Securities Linked</span>
        </div>
        <h2 className="text-2xl font-black text-foreground mb-4">투자 현황</h2>
        <InvestSummaryCard 
          totalAsset={portfolio.totalAsset} 
          totalProfitAmount={portfolio.totalProfitAmount} 
          totalProfitRate={portfolio.totalProfitRate} 
        />
      </section>

      {/* Recommendations Section */}
      <RecommendationSection recommendations={recommendations} />

      {/* Holdings Section */}
      <section className="px-1">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-black text-foreground">보유 주식</h2>
          <div className="flex items-center gap-1.5 px-3 py-1 bg-muted rounded-full">
            <CircleDollarSign className="w-3.5 h-3.5 text-muted-foreground" />
            <span className="text-[10px] font-black text-muted-foreground">
              예수금 <AmountText amount={portfolio.buyingPower} showSign={false} />
            </span>
          </div>
        </div>

        <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-muted">
          {portfolio.holdings.length > 0 ? (
            <div className="flex flex-col">
              {portfolio.holdings.map((item, idx) => (
                <div key={item.stock.id} className={idx !== 0 ? "border-t border-muted" : ""}>
                  <StockItem 
                    stock={item.stock} 
                    subtitleType="holdings" 
                    quantity={item.quantity} 
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="p-12 flex flex-col items-center justify-center text-center gap-3">
              <Wallet className="w-8 h-8 text-muted-foreground/20" />
              <p className="text-sm font-bold text-muted-foreground">보유한 주식이 없습니다.</p>
            </div>
          )}
        </div>
      </section>

      {/* Watchlist Section */}
      <section className="px-1">
        <h2 className="text-lg font-black text-foreground mb-4">AI 추천 & 관심 종목</h2>
        <div className="grid grid-cols-1 gap-3">
          {watchlist.map((stock) => (
            <div key={stock.id} className="bg-muted/20 p-1 rounded-3xl hover:bg-muted/40 transition-colors">
              <StockItem stock={stock} subtitleType="ticker" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
