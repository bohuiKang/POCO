import { useState } from "react";
import { Input } from "@/components/ui/input";
import BottomCTA from "@/components/common/BottomCTA";
import SectionTitle from "@/components/common/SectionTitle";

export interface FixedExpense {
  name: string;
  amount: number;
}

interface SalaryInputFormProps {
  title?: string;
  subtitle?: string;
  ctaText?: string;
  initialSalary?: number;
  initialPayDay?: string;
  initialExpectedExpense?: number;
  fixedExpenses?: FixedExpense[];
  onNext: (data: { salary: string; payDay: string; expectedExpense: string }) => void;
}

export default function SalaryInputForm({ 
  title = "급여 정보를 입력해주세요",
  subtitle = "예산 추천을 위해 필요해요",
  ctaText = "다음",
  initialSalary, 
  initialPayDay,
  initialExpectedExpense, 
  fixedExpenses = [
    { name: "월세", amount: 600000 },
    { name: "통신비", amount: 80000 },
    { name: "교통비", amount: 150000 },
  ],
  onNext 
}: SalaryInputFormProps) {
  const [salary, setSalary] = useState(initialSalary ? initialSalary.toLocaleString() : "3,500,000");
  const [payDay, setPayDay] = useState(initialPayDay || "25");
  const [expectedExpense, setExpectedExpense] = useState(initialExpectedExpense ? initialExpectedExpense.toLocaleString() : "2,100,000");

  const isValid = salary.trim() !== "" && expectedExpense.trim() !== "" && payDay.trim() !== "";

  return (
    <div className="flex flex-col h-full pt-10">
      <SectionTitle 
        title={title} 
        subtitle={subtitle} 
      />

      <div className="space-y-6 mb-auto pb-24">
        <div>
          <label className="text-sm font-medium text-muted-foreground mb-2 block">월 급여</label>
          <div className="relative">
            <Input
              value={salary}
              onChange={(e) => setSalary(e.target.value.replace(/[^0-9,]/g, ""))}
              className="h-14 rounded-xl bg-secondary border-0 text-base font-bold pr-12"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">원</span>
          </div>
        </div>
        <div>
          <label className="text-sm font-medium text-muted-foreground mb-2 block">급여일</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-medium z-10">매월</span>
            <Input
              value={payDay}
              onChange={(e) => setPayDay(e.target.value.replace(/[^0-9]/g, ""))}
              className="h-14 rounded-xl bg-secondary border-0 text-base font-bold pl-12 pr-12"
              maxLength={2}
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">일</span>
          </div>
        </div>
        <div>
          <label className="text-sm font-medium text-muted-foreground mb-2 block">예상 월 지출</label>
          <div className="relative mb-3">
            <Input
              value={expectedExpense}
              onChange={(e) => setExpectedExpense(e.target.value.replace(/[^0-9,]/g, ""))}
              className="h-14 rounded-xl bg-secondary border-0 text-base font-bold pr-12"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">원</span>
          </div>
          
          {fixedExpenses.length > 0 && (
            <div className="bg-secondary/50 rounded-xl p-4 mt-4">
              <p className="text-xs font-bold text-muted-foreground mb-3">AI가 아래 고정비를 찾아냈어요</p>
              <ul className="space-y-2">
                {fixedExpenses.map((exp, i) => (
                  <li key={i} className="flex justify-between items-center bg-background p-3 rounded-lg border shadow-sm">
                    <span className="text-sm font-medium">{exp.name}</span>
                    <span className="text-sm font-bold text-primary">{exp.amount.toLocaleString()}원</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
      
      <div className="pt-4 bg-background z-10">
        <BottomCTA onClick={() => onNext({ salary, payDay, expectedExpense })} disabled={!isValid}>
          {ctaText}
        </BottomCTA>
      </div>
    </div>
  );
}
