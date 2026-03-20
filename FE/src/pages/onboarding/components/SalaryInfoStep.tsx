import BottomCTA from "@/components/common/BottomCTA";
import { useState, useEffect } from "react";
import { Sparkles, Calendar, Wallet } from "lucide-react";

interface SalaryInfoStepProps {
  onNext: (amount: number, day: string) => void;
  predictedSalary?: number;
  currentBalance?: number;
}

export default function SalaryInfoStep({ onNext, predictedSalary, currentBalance = 1250000 }: SalaryInfoStepProps) {
  const [amount, setAmount] = useState(predictedSalary ? predictedSalary.toString() : "");
  const [day, setDay] = useState("25");

  // Calculate remaining days until salary day
  const today = new Date().getDate();
  const salaryDay = Number(day);
  const remainingDays = salaryDay > today 
    ? salaryDay - today 
    : (new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate() - today) + salaryDay;

  useEffect(() => {
    if (predictedSalary) {
        setAmount(predictedSalary.toString());
    }
  }, [predictedSalary]);

  const handleAmountChange = (val: string) => {
    const numeric = val.replace(/[^0-9]/g, "");
    setAmount(numeric);
  };

  const handleDayChange = (val: string) => {
    const numeric = val.replace(/[^0-9]/g, "");
    if (numeric === "" || (Number(numeric) >= 1 && Number(numeric) <= 31)) {
        setDay(numeric);
    }
  };

  const isValid = amount && day && Number(day) >= 1 && Number(day) <= 31;

  return (
    <div className="flex-1 flex flex-col px-6 pt-10 pb-6 h-full bg-background -mx-6 overflow-y-auto">
      <h1 className="text-xl font-bold text-foreground mb-2 tracking-tight transition-all">급여 정보를 확인해주세요</h1>
      <p className="text-muted-foreground mb-4 text-xs leading-relaxed font-medium">
        연동된 계좌를 분석하여 급여를 가져왔습니다.
      </p>

      {/* Dynamic Context Card */}
      <div className="bg-primary/5 p-4 rounded-2xl mb-10 border border-primary/10 space-y-3">
          <div className="flex items-center gap-2">
              <Wallet className="w-4 h-4 text-primary" />
              <p className="text-xs font-bold text-slate-700">현재 주거래 통장 잔액 : <span className="text-primary">{currentBalance.toLocaleString()}원</span></p>
          </div>
          <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-primary" />
              <p className="text-xs font-bold text-slate-700">다음 급여일까지 <span className="text-primary">{remainingDays}일</span> 남았습니다.</p>
          </div>
          <p className="text-[10px] text-slate-400 font-medium tracking-tight bg-white/50 p-2 rounded-xl border border-slate-100">
              * 이번 주기는 남은 잔액 {currentBalance.toLocaleString()}원을 기준으로 예산안을 짤게요. (다음 급여일부터는 설정한 월 급여가 반영됩니다!)
          </p>
      </div>

      <div className="space-y-12">
        <div>
          <div className="flex justify-between items-center mb-4">
            <label className="text-[10px] font-black text-slate-300 uppercase tracking-widest px-1">예상 월 급여</label>
            {predictedSalary && (
                <div className="flex items-center gap-1 px-2 py-0.5 bg-primary/10 rounded-full">
                    <Sparkles className="w-2.5 h-2.5 text-primary fill-primary" />
                    <span className="text-[9px] font-bold text-primary italic tracking-tight">AI 예측</span>
                </div>
            )}
          </div>
          <div className="relative">
            <input 
              type="text"
              value={amount === "0" ? "" : Number(amount).toLocaleString()}
              onChange={(e) => handleAmountChange(e.target.value)}
              className="w-full text-3xl font-black bg-transparent border-b-2 border-slate-100 focus:border-primary transition-colors pb-3 outline-none"
              placeholder="0"
            />
            <span className="absolute right-0 bottom-3 text-xl font-bold text-slate-300">원</span>
          </div>
        </div>

        <div>
           <label className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-4 block px-1">정기 급여일</label>
           <div className="relative">
            <input 
              type="text"
              value={day}
              onChange={(e) => handleDayChange(e.target.value)}
              className="w-full text-3xl font-black bg-transparent border-b-2 border-slate-100 focus:border-primary transition-colors pb-3 outline-none"
              placeholder="25"
              maxLength={2}
            />
            <span className="absolute right-0 bottom-3 text-xl font-bold text-slate-300">일</span>
          </div>
           <p className="mt-4 text-[11px] text-slate-400 font-medium px-1 leading-relaxed">
               * 매달 <span className="text-primary font-bold">{day || "__"}일</span>에 정기적으로 입금되는 날짜를 입력해주세요.
           </p>
        </div>
      </div>

      <div className="mt-12 group pb-32">
        <BottomCTA onClick={() => onNext(Number(amount), day)} disabled={!isValid}>
            데이터 분석 시작
        </BottomCTA>
      </div>
    </div>
  );
}
