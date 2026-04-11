import { AmountText } from "@/components/common/AmountText";
import { TrendingUp, PieChart } from "lucide-react";

interface InvestSummaryCardProps {
  totalAsset: number;
  totalProfitAmount: number;
  totalProfitRate: number;
}

export const InvestSummaryCard = ({
  totalAsset,
  totalProfitAmount,
  totalProfitRate,
}: InvestSummaryCardProps) => {
  const isPositive = totalProfitAmount >= 0;

  return (
    <div className="relative overflow-hidden p-8 bg-white rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-slate-100 flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2 mb-1">
          <PieChart className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Total Valuation</span>
        </div>
        <div className="flex items-baseline gap-1">
          <p className="text-3xl font-black text-foreground">{totalAsset.toLocaleString()}</p>
          <span className="text-lg font-bold text-foreground">원</span>
        </div>
      </div>

      <div className="flex items-center justify-between p-5 bg-slate-50 rounded-3xl border border-slate-100">
        <div className="flex flex-col gap-0.5">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Growth</span>
          <div className={`flex items-center gap-1.5 font-black text-sm ${isPositive ? "text-red-500" : "text-blue-500"}`}>
            {isPositive && <TrendingUp className="w-3.5 h-3.5" />}
            <AmountText amount={totalProfitAmount} showSign />
          </div>
        </div>
        
        <div className="h-8 w-px bg-slate-200" />

        <div className="flex flex-col items-end gap-0.5">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Profit Rate</span>
          <div className={`font-black text-lg ${isPositive ? "text-red-500" : "text-blue-500"}`}>
            <AmountText amount={totalProfitRate} showSign />%
          </div>
        </div>
      </div>

      {/* Decorative Gradient Overlay */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 -mr-16 -mt-16 rounded-full blur-3xl opacity-50" />
    </div>
  );
};
