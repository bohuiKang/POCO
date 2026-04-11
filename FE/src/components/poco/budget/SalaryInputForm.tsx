import { useState } from "react";
import { 
  Calendar, 
  DollarSign
} from "lucide-react";
import BottomCTA from "@/components/common/BottomCTA";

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
  ctaText = "다음",
  initialSalary, 
  initialPayDay,
  onNext 
}: SalaryInputFormProps) {
  const [salary, setSalary] = useState(initialSalary ? initialSalary.toLocaleString() : "3,500,000");
  const [payDay, setPayDay] = useState(initialPayDay || "25");

  const isValid = salary.trim() !== "" && payDay.trim() !== "";

  return (
    <div className="flex flex-col h-full space-y-10 pb-32 pt-4">
      <div className="space-y-8">
        {/* Salary Input */}
        <div className="space-y-3">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">평균 월 급여</label>
          <div className="relative group">
            <div className="absolute left-6 top-1/2 -translate-y-1/2 w-10 h-10 bg-primary/10 rounded-2xl flex items-center justify-center text-primary transition-transform group-focus-within:scale-110">
              <DollarSign className="w-5 h-5" />
            </div>
            <input
              value={salary}
              onChange={(e) => setSalary(e.target.value.replace(/[^0-9,]/g, ""))}
              className="w-full h-20 rounded-[32px] bg-white border border-slate-200/60 pl-20 pr-12 text-2xl font-black text-foreground focus:ring-4 focus:ring-primary/5 outline-none transition-all placeholder:text-slate-200"
              placeholder="0"
            />
            <span className="absolute right-8 top-1/2 -translate-y-1/2 font-bold text-slate-300">원</span>
          </div>
        </div>

        {/* Pay Day Input */}
        <div className="space-y-3">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">급여 입금일</label>
          <div className="relative group">
            <div className="absolute left-6 top-1/2 -translate-y-1/2 w-10 h-10 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 transition-transform group-focus-within:scale-110">
              <Calendar className="w-5 h-5" />
            </div>
            <span className="absolute left-20 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">매월</span>
            <input
              value={payDay}
              onChange={(e) => setPayDay(e.target.value.replace(/[^0-9]/g, ""))}
              className="w-full h-20 rounded-[32px] bg-white border border-slate-200/60 pl-32 pr-12 text-2xl font-black text-foreground focus:ring-4 focus:ring-primary/5 outline-none transition-all placeholder:text-slate-200"
              maxLength={2}
              placeholder="25"
            />
            <span className="absolute right-8 top-1/2 -translate-y-1/2 font-bold text-slate-300 text-lg">일</span>
          </div>
        </div>
      </div>
      
      <div className="fixed bottom-10 left-6 right-6 z-20">
        <BottomCTA onClick={() => onNext({ salary, payDay, expectedExpense: "0" })} disabled={!isValid}>
          {ctaText}
        </BottomCTA>
      </div>
    </div>
  );
}

