import type { EtfProduct } from '@/services/investService';

interface EtfCardProps {
  etf: EtfProduct;
  onBuy?: (etf: EtfProduct) => void;
}

export function EtfCard({ etf, onBuy }: EtfCardProps) {
  return (
    <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 flex flex-col gap-3">
      {/* 종목 정보 */}
      <div className="flex-1 min-w-0">
        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest truncate">
          {etf.ticker}
        </p>
        <p className="text-sm font-bold text-foreground leading-snug mt-0.5 line-clamp-2">
          {etf.productName}
        </p>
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
