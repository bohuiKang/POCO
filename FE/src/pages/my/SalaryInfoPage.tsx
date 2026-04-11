import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Wallet } from 'lucide-react';
import SalaryInputForm from '@/components/poco/budget/SalaryInputForm';
import { useBudgetStore } from '@/store/useBudgetStore';

export default function SalaryInfoPage() {
  const navigate = useNavigate();
  const { salary, salaryDay, expectedExpense, setSalary, setSalaryDay, setExpectedExpense } = useBudgetStore();

  return (
    <div className="flex flex-col min-h-screen bg-slate-50/50 -mx-4 pb-4 animate-in fade-in slide-in-from-right-4 duration-500">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-xl px-4 py-4 flex items-center gap-2 border-b border-slate-200/60">
        <button 
          onClick={() => navigate(-1)}
          className="p-2 -ml-1 hover:bg-slate-100 rounded-xl transition-colors"
        >
          <ChevronLeft className="w-6 h-6 text-foreground" />
        </button>
        <h1 className="text-lg font-black text-foreground tracking-tight">급여 정보 설정</h1>
      </header>

      <div className="flex-1 overflow-y-auto pt-6 px-6">
        <div className="mb-8 space-y-1">
          <div className="flex items-center gap-2 text-primary mb-2">
            <Wallet className="w-5 h-5" />
            <span className="text-[10px] font-black uppercase tracking-widest">Financial Profile</span>
          </div>
          <h2 className="text-2xl font-black text-foreground tracking-tight leading-tight">
            급여와 기본 지출을<br/>알려주세요
          </h2>
          <p className="text-xs font-bold text-slate-400 leading-relaxed">
            입력하신 정보를 바탕으로 AI가 최적의 예산을 추천해드려요.
          </p>
        </div>

        <SalaryInputForm 
          ctaText="정보 저장하고 돌아가기"
          initialSalary={salary}
          initialPayDay={salaryDay}
          initialExpectedExpense={expectedExpense}
          onNext={(data) => {
            setSalary(Number(data.salary.replace(/,/g, '')));
            setSalaryDay(data.payDay);
            setExpectedExpense(Number(data.expectedExpense.replace(/,/g, '')));
            alert('급여 정보가 안전하게 저장되었습니다.');
            navigate(-1);
          }}
        />

        <div className="mt-8 px-4 py-4 bg-slate-100 rounded-2xl flex items-start gap-3 border border-slate-200/50">
          <div className="w-5 h-5 bg-white rounded-full flex items-center justify-center text-slate-400 mt-0.5 shrink-0">
            <span className="text-[10px] font-black">i</span>
          </div>
          <p className="text-[11px] font-bold text-slate-500 leading-relaxed">
            수정한 정보는 <span className="text-primary">다음 급여일 예산안</span>부터 자동으로 적용됩니다. 이번 달 예산에는 영향을 주지 않아요.
          </p>
        </div>
      </div>
    </div>
  );
}
