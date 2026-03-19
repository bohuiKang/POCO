import { AmountText } from "@/components/common/AmountText";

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
  return (
    <div className="p-6 bg-white rounded-3xl shadow-sm border border-slate-100 mb-2">
      <p className="text-sm text-slate-500 font-medium mb-1">총 자산</p>
      <p className="text-2xl font-bold text-foreground mb-3">{totalAsset.toLocaleString()}원</p>
      
      <div className="flex items-center gap-2 text-sm">
        <span className="text-slate-500">수익금</span>
        <div className="font-semibold flex gap-1 bg-slate-50 px-2 py-1 rounded-lg">
          <AmountText amount={totalProfitAmount} showSign />
          <span className="text-slate-300">|</span>
          <AmountText amount={totalProfitRate} showSign />%
        </div>
      </div>
    </div>
  );
};
