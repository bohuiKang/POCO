import { useEffect } from 'react';
import { InvestSummaryCard } from '@/components/poco/invest/InvestSummaryCard';
import { StockItem } from '@/components/poco/invest/StockItem';
import { EmptyState } from '@/components/common/EmptyState';
import { AmountText } from '@/components/common/AmountText';
import { useInvestStore } from '@/store/useInvestStore';

export default function InvestPage() {
  const { portfolio, watchlist, isLoading, fetchInvestData } = useInvestStore();

  useEffect(() => {
    fetchInvestData();
  }, [fetchInvestData]);

  if (isLoading || !portfolio) {
    return (
      <div className="flex flex-col items-center justify-center p-20 mt-20 text-slate-400">
        <div className="animate-spin w-8 h-8 border-4 border-[var(--toss-blue)] border-t-transparent rounded-full mb-4" />
        <p className="font-semibold text-sm">투자 정보를 불러오는 중입니다...</p>
      </div>
    );
  }

  const hasHoldings = portfolio.holdings.length > 0;

  return (
    <div className="flex flex-col gap-6">
      <section>
        <h2 className="text-lg font-bold text-foreground mb-3 px-1">투자로 모은 금액</h2>
        
        {hasHoldings ? (
          <InvestSummaryCard 
            totalAsset={portfolio.totalAsset} 
            totalProfitAmount={portfolio.totalProfitAmount} 
            totalProfitRate={portfolio.totalProfitRate} 
          />
        ) : (
          <EmptyState 
            title="아직 투자한 주식이 없어요"
            description="첫 투자를 시작하고 자산을 불려보세요."
            actionLabel="투자 시작하기"
            onActionClick={() => console.log('투자 상품 추천으로 이동')}
            className="border border-dashed border-slate-200 rounded-2xl bg-white"
          />
        )}
      </section>

      <section>
        <div className="flex items-center justify-between mb-3 px-1">
          <h2 className="text-lg font-bold text-foreground">보유 주식</h2>
          <span className="text-sm text-slate-500 font-medium cursor-pointer flex items-center gap-1">
            주문가능 <AmountText amount={portfolio.buyingPower} showSign={false} />
          </span>
        </div>

        {hasHoldings ? (
          <div className="flex flex-col">
            {portfolio.holdings.map((item) => (
              <StockItem 
                key={item.stock.id} 
                stock={item.stock} 
                subtitleType="holdings" 
                quantity={item.quantity} 
              />
            ))}
          </div>
        ) : (
          <div className="w-full flex items-center justify-center p-6 text-sm text-slate-400 bg-slate-50 rounded-2xl">
            보유중인 주식이 없습니다
          </div>
        )}
      </section>

      <section>
         <h2 className="text-lg font-bold text-foreground mb-3 px-1">관심 주식</h2>
         <div className="flex flex-col">
           {watchlist.map((stock) => (
             <StockItem key={stock.id} stock={stock} subtitleType="ticker" />
           ))}
         </div>
      </section>
      
      <div className="h-6" />
    </div>
  );
}
