import { useState } from "react";
import { Input } from "@/components/ui/input";
import BottomCTA from "@/components/common/BottomCTA";
import SectionTitle from "@/components/common/SectionTitle";

interface SalaryInputFormProps {
  initialSalary?: number;
  initialExpectedExpense?: number;
  onNext: (data: { salary: string; expectedExpense: string }) => void;
}

export default function SalaryInputForm({ initialSalary, initialExpectedExpense, onNext }: SalaryInputFormProps) {
  // Store에서 주입받은 초기값을 활용하여 스텝 이동 시 상태 유지
  const [salary, setSalary] = useState(initialSalary ? initialSalary.toLocaleString() : "3,500,000");
  const [payDay, setPayDay] = useState("25");
  const [expectedExpense, setExpectedExpense] = useState(initialExpectedExpense ? initialExpectedExpense.toLocaleString() : "2,100,000");

  const isValid = salary.trim() !== "" && expectedExpense.trim() !== "";

  return (
    <div className="flex flex-col h-full pt-10">
      <SectionTitle 
        title="급여 정보를 입력해주세요" 
        subtitle="예산 추천을 위해 필요해요" 
      />

      <div className="space-y-6 mb-auto">
        <div>
          <label className="text-sm text-muted-foreground mb-2 block font-medium">월 급여</label>
          <div className="relative">
            <Input
              value={salary}
              onChange={(e) => setSalary(e.target.value.replace(/[^0-9,]/g, ""))}
              className="h-14 rounded-xl bg-secondary border-0 text-base pr-12"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">원</span>
          </div>
        </div>
        <div>
          <label className="text-sm text-muted-foreground mb-2 block font-medium">급여일</label>
          <div className="relative">
            <Input
              value={payDay}
              onChange={(e) => setPayDay(e.target.value.replace(/[^0-9]/g, ""))}
              className="h-14 rounded-xl bg-secondary border-0 text-base pr-12"
              maxLength={2}
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">일</span>
          </div>
        </div>
        <div>
          <label className="text-sm text-muted-foreground mb-2 block font-medium">예상 월 지출</label>
          <div className="relative">
            <Input
              value={expectedExpense}
              onChange={(e) => setExpectedExpense(e.target.value.replace(/[^0-9,]/g, ""))}
              className="h-14 rounded-xl bg-secondary border-0 text-base pr-12"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">원</span>
          </div>
        </div>
      </div>
      <BottomCTA onClick={() => onNext({ salary, expectedExpense })} disabled={!isValid}>
        예산 추천 받기
      </BottomCTA>
    </div>
  );
}
