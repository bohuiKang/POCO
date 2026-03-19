import type { Stock } from "@/services/investService";
import { AmountText } from "@/components/common/AmountText";

interface StockItemProps {
  stock: Stock;
  subtitleType: "holdings" | "ticker";
  quantity?: number;
}

export const StockItem = ({ stock, subtitleType, quantity }: StockItemProps) => {
  const subtitle = subtitleType === "holdings" ? `${quantity}주` : stock.ticker;

  return (
    <div className="flex items-center justify-between p-4 bg-white rounded-2xl mb-2 border border-slate-50 hover:bg-slate-50 transition-colors cursor-pointer">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-400">
          {stock.name.charAt(0)}
        </div>
        <div>
          <p className="font-semibold text-foreground">{stock.name}</p>
          <p className="text-xs text-slate-500">{subtitle}</p>
        </div>
      </div>
      
      <div className="text-right">
        <p className="font-bold text-foreground flex items-center justify-end">
          {stock.currentPrice.toLocaleString()}원
        </p>
        <p className="text-xs font-medium">
          <AmountText amount={stock.changeRate} showSign />%
        </p>
      </div>
    </div>
  );
};
