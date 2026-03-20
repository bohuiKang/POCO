import { useEffect, useState } from "react";
import type { BudgetCategory } from "@/services/budgetService";
import BudgetCategoryEditableRow from "./BudgetCategoryEditableRow";
import { PieChart } from "lucide-react";

interface BudgetInlineEditorProps {
  initialBudgets: BudgetCategory[];
  totalAmountText?: string;
}

export default function BudgetInlineEditor({
  initialBudgets,
  totalAmountText = "총 한 달 예산",
}: BudgetInlineEditorProps) {
  const [localBudgets, setLocalBudgets] = useState<BudgetCategory[]>([]);

  useEffect(() => {
    if (initialBudgets.length > 0) {
      setLocalBudgets(initialBudgets.map(b => ({ ...b })));
    }
  }, [initialBudgets]);

  const totalAmount = localBudgets.reduce((sum, b) => sum + b.amount, 0);

  if (initialBudgets.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-8 text-center animate-pulse">
        <div className="w-16 h-16 bg-slate-100 rounded-3xl mb-4" />
        <p className="text-sm font-bold text-slate-400">예산 목록을 불러오는 중...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-slate-50/50 relative animate-in fade-in duration-500">
      <div className="flex-1 px-6 overflow-y-auto pb-12">
        {/* Total Budget Summary Card */}
        <section className="mt-4 mb-8">
          <div className="p-6 bg-slate-900 rounded-[32px] text-white shadow-xl shadow-slate-900/10 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-10">
              <PieChart className="w-24 h-24" />
            </div>
            
            <div className="relative z-10 space-y-4">
              <div className="flex items-center gap-2 px-3 py-1 bg-white/10 rounded-full w-fit">
                <PieChart className="w-3 h-3 text-primary" />
                <span className="text-[10px] font-black uppercase tracking-widest text-white/80">{totalAmountText}</span>
              </div>
              
              <div className="space-y-0.5">
                <p className="text-3xl font-black tracking-tighter">
                  {totalAmount.toLocaleString()}
                  <span className="text-lg ml-1 font-bold text-white/50">원</span>
                </p>
                <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
                  <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Active Budgeting</p>
                </div>
              </div>

              {/* Distribution Bar */}
              <div className="flex h-2.5 w-full bg-white/10 rounded-full overflow-hidden mt-4">
                {localBudgets.map((b, i) => (
                  <div 
                    key={i} 
                    className={`${b.color || 'bg-slate-400'} transition-all duration-700 ease-out`} 
                    style={{ width: `${totalAmount > 0 ? (b.amount / totalAmount) * 100 : 0}%` }}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        <div className="flex items-center justify-between mb-4 px-1">
          <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest">카테고리별 예산 분배</h3>
        </div>

        <div className="space-y-3">
          {localBudgets.map((category, index) => (
            <BudgetCategoryEditableRow
              key={index}
              name={category.name}
              amount={category.amount}
              totalAmount={totalAmount}
              color={category.color || 'bg-slate-400'}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
