interface BudgetCategoryEditableRowProps {
  name: string;
  amount: number;
  totalAmount: number;
  color: string;
}

export default function BudgetCategoryEditableRow({
  name,
  amount,
  totalAmount,
  color
}: BudgetCategoryEditableRowProps) {
  const ratio = totalAmount > 0 ? Math.round((amount / totalAmount) * 100) : 0;

  return (
    <div className="flex items-center justify-between p-5 bg-white rounded-[28px] border border-slate-200/60 shadow-sm transition-all hover:border-primary/10 group">
      <div className="flex items-center gap-4">
        <div className={`w-10 h-10 rounded-2xl ${color} flex items-center justify-center shadow-sm`}>
          <div className="w-1.5 h-1.5 bg-white rounded-full opacity-40" />
        </div>
        <div className="space-y-0.5 text-left">
          <p className="text-sm font-bold text-foreground tracking-tight">{name}</p>
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-black text-primary uppercase tracking-tighter bg-primary/10 px-1.5 py-0.5 rounded-md">{ratio}%</span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Budget Allocation</span>
          </div>
        </div>
      </div>
      <div className="text-right">
        <p className="text-[15px] font-black text-foreground tracking-tight">
          {amount.toLocaleString()}
          <span className="text-xs ml-0.5 font-bold text-slate-400">원</span>
        </p>
      </div>
    </div>
  );
}
