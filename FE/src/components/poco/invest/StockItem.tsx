import type { Stock } from "@/services/investService";
import { AmountText } from "@/components/common/AmountText";
import { TrendingUp, TrendingDown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { PATHS } from "@/router/paths";

interface StockItemProps {
  stock: Stock;
  subtitleType: "holdings" | "ticker";
  quantity?: number;
}

export const StockItem = ({ stock, subtitleType, quantity }: StockItemProps) => {
  const navigate = useNavigate();

  const handleNavigate = () => {
    navigate(PATHS.STOCK_DETAIL.replace(":id", stock.id));
  };

  const subtitle = subtitleType === "holdings" ? `${quantity}주` : stock.ticker;
  const isPositive = stock.changeRate >= 0;

  // Generate a consistent color based on stock name
  const bgColors = ["bg-blue-50", "bg-purple-50", "bg-indigo-50", "bg-emerald-50", "bg-rose-50"];
  const textColors = ["text-blue-500", "text-purple-500", "text-indigo-500", "text-emerald-500", "text-rose-500"];
  const colorIdx = (stock.name.charCodeAt(0) + stock.name.length) % bgColors.length;

  return (
    <div 
      onClick={handleNavigate}
      className="flex items-center justify-between p-5 bg-transparent hover:bg-slate-50 transition-all cursor-pointer group"
    >
      <div className="flex items-center gap-4">
        <div className={`w-12 h-12 rounded-2xl ${bgColors[colorIdx]} flex items-center justify-center text-lg font-black ${textColors[colorIdx]} shadow-sm group-hover:scale-105 transition-transform`}>
          {stock.name.charAt(0)}
        </div>
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center gap-1.5">
            <p className="font-black text-[15px] text-foreground">{stock.name}</p>
            <span className="text-[9px] font-black px-1.5 py-0.5 bg-muted rounded text-muted-foreground uppercase tracking-tighter">
              {stock.type}
            </span>
          </div>
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-tight">{subtitle}</p>
        </div>
      </div>
      
      <div className="text-right flex flex-col gap-0.5">
        <p className="font-black text-[15px] text-foreground">
          {stock.currentPrice.toLocaleString()}원
        </p>
        <div className={`flex items-center justify-end gap-1 text-[11px] font-black ${isPositive ? "text-red-500" : "text-blue-500"}`}>
          {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
          <AmountText amount={stock.changeRate} showSign />%
        </div>
      </div>
    </div>
  );
};
