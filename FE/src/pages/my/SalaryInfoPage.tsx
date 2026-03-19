import { useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import SalaryInputForm from '@/components/poco/budget/SalaryInputForm';
import { useBudgetStore } from '@/store/useBudgetStore';

export default function SalaryInfoPage() {
  const navigate = useNavigate();
  const { salary, salaryDay, expectedExpense, setSalary, setSalaryDay, setExpectedExpense } = useBudgetStore();

  return (
    <div className="flex flex-col h-full bg-background relative">
      <div className="flex items-center gap-2 p-4 shrink-0">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-foreground hover:bg-secondary rounded-full transition-colors">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h1 className="text-xl font-bold text-foreground">급여 정보 수정</h1>
      </div>

      <div className="flex-1 overflow-y-auto">
        <SalaryInputForm 
          title="급여 및 지출 설정"
          subtitle="내역을 수정하면 AI 추천 예산이 달라질 수 있어요."
          ctaText="저장하기"
          initialSalary={salary}
          initialPayDay={salaryDay}
          initialExpectedExpense={expectedExpense}
          onNext={(data) => {
            setSalary(Number(data.salary.replace(/,/g, '')));
            setSalaryDay(data.payDay);
            setExpectedExpense(Number(data.expectedExpense.replace(/,/g, '')));
            alert('급여 정보가 로컬 저장소에 저장되었습니다.');
            navigate(-1);
          }}
        />
      </div>
    </div>
  );
}
