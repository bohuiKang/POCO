import { useState } from 'react';
import { X, TrendingUp, TrendingDown } from 'lucide-react';
import type { EtfProduct, InvestmentHolding } from '@/services/investService';
import { useInvestStore } from '@/store/useInvestStore';

type OrderMode = 'BUY' | 'SELL';

interface OrderSheetProps {
  etf?: EtfProduct;
  holding?: InvestmentHolding;
  mode: OrderMode;
  onClose: () => void;
}

export function OrderSheet({ etf, holding, mode, onClose }: OrderSheetProps) {
  const [quantity, setQuantity] = useState(1);
  const { placeOrder, isOrdering, activeAccountId } = useInvestStore();

  const unitPrice = etf?.currentPrice ?? holding?.averageBuyPrice ?? 0;
  const productName = etf?.productName ?? holding?.productName ?? '';
  const ticker = etf?.ticker ?? holding?.ticker ?? '';
  const etfProductId = etf?.etfProductId ?? holding?.etfProductId ?? 0;
  const maxQuantity = mode === 'SELL' ? (holding?.quantity ?? 1) : 999;
  const isPositive = (etf?.priceChangeRate ?? 0) >= 0;
  const totalAmount = unitPrice * quantity;

  const handleConfirm = async () => {
    if (!activeAccountId) return;
    try {
      await placeOrder({
        investmentAccountId: activeAccountId,
        etfProductId,
        orderType: mode,
        quantity,
        price: unitPrice,
        certificatePin: '',
      });
      onClose();
    } catch {
      // 에러는 store에서 처리
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-[430px] bg-white rounded-t-3xl px-6 pt-6 pb-10 shadow-2xl animate-in slide-in-from-bottom-4 duration-300">
        {/* 헤더 */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">{ticker}</p>
            <h2 className="text-lg font-black text-foreground mt-0.5 line-clamp-1">{productName}</h2>
          </div>
          <button onClick={onClose} className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center">
            <X className="w-4 h-4 text-slate-500" />
          </button>
        </div>

        {/* 현재가 */}
        <div className="flex items-center gap-2 mb-6">
          <span className="text-2xl font-black">{unitPrice.toLocaleString()}원</span>
          {etf && (
            <span className={`flex items-center gap-0.5 text-sm font-bold ${isPositive ? 'text-red-500' : 'text-blue-500'}`}>
              {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
              {isPositive ? '+' : ''}{(etf.priceChangeRate ?? 0).toFixed(2)}%
            </span>
          )}
        </div>

        {/* 수량 선택 */}
        <div className="flex items-center justify-between bg-slate-50 rounded-2xl p-4 mb-4">
          <button
            onClick={() => setQuantity(Math.max(1, quantity - 1))}
            className="w-10 h-10 rounded-xl bg-white shadow-sm font-black text-xl flex items-center justify-center active:scale-95"
          >
            −
          </button>
          <div className="text-center">
            <p className="text-2xl font-black text-foreground">{quantity}주</p>
            <p className="text-xs text-slate-400 mt-0.5">≈ {totalAmount.toLocaleString()}원</p>
          </div>
          <button
            onClick={() => setQuantity(Math.min(maxQuantity, quantity + 1))}
            className="w-10 h-10 rounded-xl bg-white shadow-sm font-black text-xl flex items-center justify-center active:scale-95"
          >
            +
          </button>
        </div>

        {/* 확인 버튼 */}
        <button
          disabled={isOrdering}
          onClick={handleConfirm}
          className={`w-full h-14 rounded-2xl font-bold text-white text-base active:scale-95 transition-all ${
            isOrdering
              ? 'bg-slate-200 text-slate-400'
              : mode === 'BUY'
              ? 'bg-gradient-to-r from-indigo-500 to-violet-500'
              : 'bg-gradient-to-r from-blue-500 to-blue-600'
          }`}
        >
          {isOrdering ? '처리 중...' : `${mode === 'BUY' ? '매수' : '매도'} ${quantity}주 확인`}
        </button>
      </div>
    </div>
  );
}
