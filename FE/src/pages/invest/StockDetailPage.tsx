import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  TrendingUp, 
  TrendingDown, 
  Zap,
  ShieldCheck,
  CircleDollarSign
} from 'lucide-react';
import { fetchStockHistory } from '@/services/investService';
import type { Stock } from '@/services/investService';
import { useInvestStore } from '@/store/useInvestStore';
import { CandleChart } from '@/components/poco/invest/CandleChart';
import { AmountText } from '@/components/common/AmountText';

import { useStockWebSocket } from '@/hooks/useStockWebSocket';
import type { CandlePoint } from '@/hooks/useStockWebSocket';

export default function StockDetailPage() {
  const { id } = useParams();
  // console.log('id:', id);
  const navigate = useNavigate();
  const { 
    portfolio, 
    watchlist, 
    recommendations, 
    isLinked, 
    fetchInvestData 
  } = useInvestStore();
  // console.log('isLinked:', isLinked);
  // console.log('portfolio:', portfolio);
  // console.log('recommendations:', recommendations);
  const [stock, setStock] = useState<Stock | null>(null);
  const [initialHistory, setInitialHistory] = useState<CandlePoint[]>([]);  // history → initialHistory
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('1D');

  const { chartData, isConnected, rsi } = useStockWebSocket(
    stock?.ticker,
    initialHistory
  );

  useEffect(() => {
    const loadData = async () => {
      // 1. Ensure data is fetched if linked
      // if (isLinked && (!portfolio || recommendations.length === 0)) {
      //   await fetchInvestData();
      // }
      // 현재 api 경로가 달라 임시로 수정
      if (!portfolio || recommendations.length === 0) {
          await fetchInvestData();
      }

      // 2. Find stock from store
      const allKnownStocks = [
        ...(portfolio?.holdings.map(h => h.stock) || []),
        ...watchlist,
        ...recommendations
      ];
      const found = allKnownStocks.find(s => s.id === id);
      
      if (found) {
        setStock(found);
        // console.log('ticker:', found.ticker);
        const historyData = await fetchStockHistory(found.ticker);
        setInitialHistory(historyData);
      }
      setIsLoading(false);
    };

    loadData();
  }, [id, portfolio, watchlist, recommendations, isLinked, fetchInvestData]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 animate-pulse">
        <div className="w-12 h-12 bg-muted rounded-full mb-4" />
        <p className="text-sm font-bold text-muted-foreground tracking-tight">시장 데이터 로드 중...</p>
      </div>
    );
  }

  if (!stock) {
    return (
      <div className="flex flex-col items-center justify-center py-32 px-6 text-center">
        <div className="w-16 h-16 bg-red-50 text-red-500 rounded-3xl flex items-center justify-center mb-6">
          <Zap className="w-8 h-8" />
        </div>
        <h1 className="text-xl font-black text-foreground mb-2">종목을 찾을 수 없습니다</h1>
        <p className="text-sm text-muted-foreground font-medium mb-8">요청하신 종목 코드가 존재하지 않거나 데이터가 없습니다.</p>
        <button 
          onClick={() => navigate(-1)}
          className="px-8 py-3 bg-foreground text-background font-black rounded-2xl active:scale-[0.98] transition-all"
        >
          돌아가기
        </button>
      </div>
    );
  }

  const isPositive = stock.changeRate >= 0;

  return (
    <div className="flex flex-col min-h-screen bg-background pb-12 animate-in fade-in slide-in-from-bottom-2 duration-500">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-xl px-4 py-4 flex items-center justify-between border-b border-muted/50">
        <button 
          onClick={() => navigate(-1)}
          className="p-2 hover:bg-muted rounded-xl transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex flex-col items-center">
          <h1 className="text-sm font-black text-foreground tracking-tight">{stock.name}</h1>
          <p className="text-[10px] text-muted-foreground font-bold tracking-tighter uppercase">{stock.ticker} · {stock.type}</p>
        </div>
        <div className="w-10" /> {/* Spacer for centering */}
      </header>

      {/* Price Summary */}
      <section className="px-6 py-6 border-b border-muted/30">
        <div className="flex items-end justify-between mb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className={`text-3xl font-black tracking-tighter ${isPositive ? 'text-red-500' : 'text-blue-500'}`}>
                <AmountText amount={stock.currentPrice} showSign={false} />
              </span>
              <div className={`flex items-center gap-0.5 px-2 py-0.5 rounded-lg text-xs font-black ${isPositive ? 'bg-red-50 text-red-500' : 'bg-blue-50 text-blue-500'}`}>
                {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {Math.abs(stock.changeRate)}%
              </div>
            </div>
            <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest">Real-time NASDAQ Quotes</p>
          </div>

          <div className="flex flex-col items-end gap-1">
            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-green-50 rounded-lg">
              <ShieldCheck className="w-3 h-3 text-green-500" />
              <span className="text-[10px] font-black text-green-600 uppercase tracking-tighter">Safe Trading</span>
            </div>
          </div>
        </div>

        {/* Timeframe Tabs */}
        <div className="flex gap-2 p-1 bg-muted/30 rounded-2xl w-fit">
          {['1D', '1W', '1M', '1Y', 'ALL'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-1.5 rounded-xl text-[10px] font-black transition-all ${
                activeTab === tab 
                  ? 'bg-white text-foreground shadow-sm' 
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </section>

      {/* Chart Section */}
      <section className="px-4 bg-muted/5 py-4">
        <CandleChart data={chartData} />
      </section>

      {/* Account Info */}
      <section className="px-6 py-8 space-y-6">
        <div className="flex items-center justify-between p-5 bg-foreground text-background rounded-[32px] shadow-xl shadow-foreground/10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center">
              <CircleDollarSign className="w-6 h-6 text-white" />
            </div>
            <div className="space-y-0.5">
              <p className="text-[10px] font-black text-white/50 uppercase tracking-widest">Buying Power</p>
              <p className="text-xl font-black">
                <AmountText amount={portfolio?.buyingPower || 0} showSign={false} />
              </p>
            </div>
          </div>
          <button className="p-3 bg-white/10 hover:bg-white/20 rounded-2xl transition-colors">
            <Zap className="w-5 h-5 text-white" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button className="h-16 bg-red-500 text-white font-black rounded-3xl shadow-lg shadow-red-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2">
            <TrendingUp className="w-5 h-5" />
            BUY
          </button>
          <button className="h-16 bg-blue-500 text-white font-black rounded-3xl shadow-lg shadow-blue-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2">
            <TrendingDown className="w-5 h-5" />
            SELL
          </button>
        </div>
      </section>

      {/* Quick Trade Info */}
      <section className="px-6 space-y-4">
        <div className="h-px bg-muted w-full" />
        <h3 className="text-xs font-black text-muted-foreground uppercase tracking-widest">About this ETF</h3>
        <p className="text-sm font-medium leading-relaxed text-foreground/80">
          {stock.name} ({stock.ticker})는 글로벌 시장 지표를 추종하는 주요 {stock.type} 상품입니다. 
          POCO의 리스크 분석 시스템을 통해 검증된 안정적인 자산군으로 분류되어 있습니다.
        </p>
      </section>
    </div>
  );
}
