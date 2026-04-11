interface BudgetSummaryCardProps {
  totalBudget: number;
  spentAmount: number;
  remainingAmount: number;
  status: "safe" | "warning" | "danger";
}

export const BudgetSummaryCard = ({
  totalBudget,
  spentAmount,
  remainingAmount,
  status,
}: BudgetSummaryCardProps) => {
  const percentage = Math.min((spentAmount / totalBudget) * 100, 100);
  const colorMap = {
    safe: "bg-[var(--toss-blue)]",
    warning: "bg-[var(--toss-yellow)]",
    danger: "bg-[var(--toss-red)]"
  };

  return (
    <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100">
      <div className="flex justify-between mb-2">
        <p className="text-sm text-slate-500 font-medium">남은 예산</p>
        <p className="text-lg font-bold text-foreground">{remainingAmount.toLocaleString()}원</p>
      </div>
      <div className="flex justify-between mb-4 text-xs text-slate-400">
        <span>쓴 돈 {spentAmount.toLocaleString()}원</span>
        <span>목표 {totalBudget.toLocaleString()}원</span>
      </div>
      
      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
        <div 
          className={`h-full ${colorMap[status]} rounded-full transition-all duration-500`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};
