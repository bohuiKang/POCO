import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Info, HelpCircle } from 'lucide-react';
import { useAccountStore } from '@/store/useAccountStore';
import BudgetInlineEditor from '@/components/poco/budget/BudgetInlineEditor';

export default function BudgetRatioSettingPage() {
  const navigate = useNavigate();
  const { budgets, fetchBudgets, isBudgetLoading } = useAccountStore();
  
  useEffect(() => {
    if (budgets.length === 0) {
      fetchBudgets();
    }
  }, [budgets.length, fetchBudgets]);

  return (
    <div className="flex flex-col min-h-screen bg-slate-50/50 -mx-4 pb-4 animate-in fade-in slide-in-from-right-4 duration-500">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-xl px-4 py-4 flex items-center justify-between border-b border-slate-200/60">
        <div className="flex items-center gap-2">
          <button 
            onClick={() => navigate(-1)}
            className="p-2 -ml-1 hover:bg-slate-100 rounded-xl transition-colors"
          >
            <ChevronLeft className="w-6 h-6 text-foreground" />
          </button>
          <h1 className="text-lg font-black text-foreground tracking-tight">예산 비율 조회</h1>
        </div>
        <button className="p-2 hover:bg-slate-100 rounded-xl transition-colors">
          <HelpCircle className="w-5 h-5 text-slate-400" />
        </button>
      </header>

      <div className="flex-1 overflow-hidden">
        {isBudgetLoading && budgets.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full py-20 animate-pulse">
            <div className="w-12 h-12 bg-muted rounded-full mb-4" />
            <div className="w-32 h-3 bg-muted rounded" />
          </div>
        ) : (
          <BudgetInlineEditor 
            initialBudgets={budgets} 
            totalAmountText="총 설정 예산"
          />
        )}
      </div>

      <div className="px-6 py-6 pb-10 bg-white/50 border-t border-slate-200/40">
        <div className="flex items-start gap-3 p-4 bg-primary/5 rounded-2xl border border-primary/10">
          <Info className="w-4 h-4 text-primary mt-0.5 shrink-0" />
          <p className="text-[11px] font-bold text-slate-600 leading-relaxed">
            현재 설정된 AI 추천 예산 비율입니다. 급여일에 맞춤 분석을 통해 자동으로 최적화되므로 수동 수정은 지원하지 않습니다.
          </p>
        </div>
      </div>
    </div>
  );
}
