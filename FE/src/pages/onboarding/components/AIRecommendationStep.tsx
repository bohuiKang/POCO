import { Info, Sparkles, TrendingUp } from "lucide-react";

interface AIRecommendationStepProps {
  onNext: () => void;
  onEdit: () => void;
  totalSalary: number;
}

export default function AIRecommendationStep({ onNext, onEdit, totalSalary }: AIRecommendationStepProps) {
  // Mocking AI generated budgets based on total salary
  const recommendations = [
    { category: "식비", amount: Math.round(totalSalary * 0.2), ratio: 20, desc: "평균보다 식비 지출이 높아요!" },
    { category: "생활비", amount: Math.round(totalSalary * 0.35), ratio: 35, desc: "고정 지출을 고려했어요." },
    { category: "쇼핑/패션", amount: Math.round(totalSalary * 0.15), ratio: 15, desc: "최근 소비가 늘어난 항목이에요." },
    { category: "저축/투자", amount: Math.round(totalSalary * 0.2), ratio: 20, desc: "희망 저축액을 반영했어요." },
    { category: "비상금", amount: Math.round(totalSalary * 0.1), ratio: 10, desc: "만원의 행복을 위해!" },
  ];

  return (
    <div className="flex-1 flex flex-col px-6 pt-10 pb-6 h-full bg-background -mx-6">
      <div className="flex items-center gap-2 mb-2">
        <Sparkles className="w-5 h-5 text-primary fill-primary" />
        <h1 className="text-xl font-bold text-foreground">포코 AI 추천 예산안</h1>
      </div>
      <p className="text-muted-foreground mb-8 text-sm">
        분석한 한 달 급여 <span className="text-foreground font-black">{totalSalary.toLocaleString()}원</span>을 기준으로<br />
        최적의 분배안을 생성했습니다.
      </p>

      <div className="bg-primary/5 p-5 rounded-[24px] mb-8 border border-primary/10 relative overflow-hidden group">
        <div className="absolute top-[-20px] right-[-20px] w-24 h-24 bg-primary/5 blur-3xl rounded-full group-hover:bg-primary/10 transition-colors" />
        <div className="flex gap-3 items-start relative z-10">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <TrendingUp className="w-4 h-4 text-primary" />
            </div>
            <div>
                <p className="text-sm text-slate-700 font-bold leading-relaxed">
                   "지난 달 식비에 <span className="text-primary underline underline-offset-4 decoration-2">약 80만원</span>을 지출하셨네요! 이번 달은 40만원으로 줄여보는 건 어떨까요?"
                </p>
            </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pr-1">
        <div className="space-y-3 pb-8">
            {recommendations.map((item) => (
                <div key={item.category} className="p-4 bg-white border border-slate-100 rounded-[20px] shadow-sm hover:border-primary/30 transition-all group">
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-black text-primary px-2 py-0.5 bg-primary/5 rounded-full">{item.ratio}%</span>
                            <p className="text-sm font-black text-foreground">{item.category}</p>
                        </div>
                        <p className="text-sm font-black text-foreground">{item.amount.toLocaleString()}원</p>
                    </div>
                    <div className="w-full bg-slate-50 h-1 rounded-full overflow-hidden mb-2">
                        <div className="h-full bg-primary" style={{ width: `${item.ratio}%` }} />
                    </div>
                    <p className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                        <Info className="w-2.5 h-2.5" />
                        {item.desc}
                    </p>
                </div>
            ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 pb-8">
        <button 
          onClick={onEdit}
          className="h-16 rounded-2xl bg-secondary text-foreground font-black text-sm active:scale-[0.95] transition-all"
        >
          직접 수정하기
        </button>
        <button 
          onClick={onNext}
          className="h-16 rounded-2xl bg-primary text-white font-black text-sm active:scale-[0.95] transition-all shadow-lg shadow-primary/20"
        >
          예산안 확정
        </button>
      </div>
    </div>
  );
}
