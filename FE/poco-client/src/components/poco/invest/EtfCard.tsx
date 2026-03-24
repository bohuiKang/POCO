import type { EtfProduct } from '@/services/investService';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface EtfCardProps {
  etf: EtfProduct;
  onBuy?: (etf: EtfProduct) => void;
}

export function EtfCard({ etf, onBuy }: EtfCardProps) {
  const isPositive = etf.priceChangeRate >= 0;

  return (
    <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 flex flex-col gap-3">
      {/* 상단: 이름 + 변동률 */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest truncate">
            {etf.ticker}
          </p>
          <p className="text-sm font-bold text-foreground leading-snug mt-0.5 line-clamp-2">
            {etf.productName}
          </p>
        </div>
        <div
          className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black shrink-0 ${
            isPositive
              ? 'bg-red-50 text-red-500'
              : 'bg-blue-50 text-blue-500'
          }`}
        >
          {isPositive ? (
            <TrendingUp className="w-3 h-3" />
          ) : (
            <TrendingDown className="w-3 h-3" />
          )}
          {isPositive ? '+' : ''}
          {etf.priceChangeRate.toFixed(2)}%
        </div>
      </div>

      {/* 현재가 */}
      <div className="flex items-baseline gap-1">
        <p className="text-xl font-black text-foreground">
          {etf.currentPrice.toLocaleString()}
        </p>
        <span className="text-sm font-semibold text-slate-400">원</span>
      </div>

      {/* 매수 버튼 */}
      {onBuy && (
        <button
          onClick={() => onBuy(etf)}
          className="w-full h-11 rounded-2xl text-sm font-bold text-white transition-all active:scale-95"
          style={{ background: 'linear-gradient(135deg, #6366f1, #818cf8)' }}
        >
          매수하기
        </button>
      )}
    </div>
  );
}
