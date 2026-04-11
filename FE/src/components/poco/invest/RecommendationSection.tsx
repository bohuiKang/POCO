import type { Stock } from '@/services/investService';
import { AmountText } from '@/components/common/AmountText';
import { TrendingUp, Sparkles, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PATHS } from '@/router/paths';

interface RecommendationSectionProps {
  recommendations: Stock[];
}

export function RecommendationSection({ recommendations }: RecommendationSectionProps) {
  const navigate = useNavigate();

  const handleNavigate = (id: string) => {
    navigate(PATHS.STOCK_DETAIL.replace(":id", id));
  };

  return (
    <section className="px-1 overflow-hidden">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary/10 rounded-xl flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-primary" />
          </div>
          <h2 className="text-lg font-black text-foreground">AI 맞춤 추천 ETF</h2>
        </div>
        <button className="text-[11px] font-bold text-muted-foreground flex items-center gap-0.5 hover:text-primary transition-colors">
          전체보기 <ChevronRight className="w-3 h-3" />
        </button>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar -mx-1 px-1">
        {recommendations.map((stock) => (
          <div 
            key={stock.id}
            onClick={() => handleNavigate(stock.id)}
            className="flex-shrink-0 w-64 bg-white rounded-3xl p-5 border border-muted shadow-sm hover:border-primary/30 transition-all cursor-pointer group active:scale-[0.98]"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="w-10 h-10 bg-slate-50 rounded-2xl flex items-center justify-center font-black text-xs text-slate-400 group-hover:bg-primary/5 group-hover:text-primary transition-colors">
                {stock.ticker.slice(0, 2)}
              </div>
              <div className={`px-2 py-1 rounded-lg text-[10px] font-black ${
                stock.changeRate >= 0 ? 'bg-red-50 text-red-500' : 'bg-blue-50 text-blue-500'
              }`}>
                {stock.changeRate >= 0 ? '+' : ''}{stock.changeRate}%
              </div>
            </div>

            <div className="space-y-1 mb-4">
              <h3 className="font-bold text-sm text-foreground truncate">{stock.name}</h3>
              <p className="text-[11px] text-muted-foreground font-medium">{stock.ticker}</p>
            </div>

            <div className="flex items-end justify-between">
              <div className="space-y-0.5">
                <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-tighter">Current Price</p>
                <div className="text-base font-black text-foreground">
                  <AmountText amount={stock.currentPrice} showSign={false} />
                </div>
              </div>
              <div className="w-8 h-8 rounded-full bg-slate-900 flex items-center justify-center group-hover:bg-primary transition-colors">
                <TrendingUp className="w-4 h-4 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
