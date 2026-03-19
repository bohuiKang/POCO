import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { useAccountStore } from '@/store/useAccountStore';
import type { BudgetCategory } from '@/services/budgetService';
import BudgetInlineEditor from '@/components/poco/budget/BudgetInlineEditor';

export default function BudgetRatioSettingPage() {
  const navigate = useNavigate();
  const { budgets, fetchBudgets, isBudgetLoading, updateBudgets } = useAccountStore();
  
  useEffect(() => {
    if (budgets.length === 0) {
      fetchBudgets();
    }
  }, [budgets.length, fetchBudgets]);

  const handleSaveAll = (finalBudgets: BudgetCategory[]) => {
    updateBudgets(finalBudgets);
    alert('예산 설정이 저장되었습니다.');
    navigate(-1);
  };

  return (
    <div className="flex flex-col h-full bg-background relative">
      <div className="flex items-center gap-2 p-4 shrink-0">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-foreground hover:bg-secondary rounded-full transition-colors">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h1 className="text-xl font-bold text-foreground">예산 직접 수정</h1>
      </div>

      <div className="flex-1 overflow-hidden">
        {isBudgetLoading && budgets.length === 0 ? (
          <div className="flex items-center justify-center h-full text-muted-foreground">목록을 불러오는 중...</div>
        ) : (
          <BudgetInlineEditor 
            initialBudgets={budgets} 
            onSaveAll={handleSaveAll}
            totalAmountText="총 한 달 예산"
            ctaText="전체 저장"
          />
        )}
      </div>
    </div>
  );
}
