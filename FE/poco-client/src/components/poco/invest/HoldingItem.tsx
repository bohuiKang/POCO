import type { InvestmentHolding } from '@/services/investService';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface HoldingItemProps {
  holding: InvestmentHolding;
  currentPrice?: number;     // 상세 페이지 연결 전까지는 optional
  onSell?: (holding: InvestmentHolding) => void;
}

export function HoldingItem({ holding, currentPrice, onSell }: HoldingItemProps) {
  const totalBuyAmount = holding.averageBuyPrice * holding.quantity;
  const totalCurrentAmount = currentPrice != null
    ? currentPrice * holding.quantity
    : null;
  const isPositive = totalCurrentAmount != null ? totalCurrentAmount >= totalBuyAmount : null;

  return (
    <div className="flex items-center gap-4 w-full">
      {/* 이름 + 수량 */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-foreground truncate">{holding.productName}</p>
        <p className="text-xs text-slate-400 mt-0.5">
          {holding.quantity}주 · 평균단가 {holding.averageBuyPrice.toLocaleString()}원
        </p>
      </div>

      {/* 손익 or 매도 버튼 */}
      <div className="flex flex-col items-end gap-1">
        {isPositive !== null && totalCurrentAmount !== null ? (
          <>
            <p className="text-sm font-bold text-foreground">
              {totalCurrentAmount.toLocaleString()}원
            </p>
            <div
              className={`flex items-center gap-0.5 text-xs font-bold ${
                isPositive ? 'text-red-500' : 'text-blue-500'
              }`}
            >
              {isPositive ? (
                <TrendingUp className="w-3 h-3" />
              ) : (
                <TrendingDown className="w-3 h-3" />
              )}
              {isPositive ? '+' : ''}
              {(totalCurrentAmount - totalBuyAmount).toLocaleString()}원
            </div>
          </>
        ) : (
          onSell && (
            <button
              onClick={() => onSell(holding)}
              className="px-3 py-1.5 rounded-xl text-xs font-bold border border-red-200 text-red-500 hover:bg-red-50 active:scale-95 transition-all"
            >
              매도
            </button>
          )
        )}
      </div>
    </div>
  );
}
