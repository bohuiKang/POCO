import { useState } from "react";
import { Check, CheckCircle2 } from "lucide-react";
import BottomCTA from "@/components/common/BottomCTA";

interface InstitutionSelectionStepProps {
  onNext: (selected: string[]) => void;
}

const INSTITUTIONS = {
  banks: [
    { id: "hana", name: "하나", icon: "🏦" },
    { id: "shinhan", name: "신한", icon: "🏦" },
    { id: "kb", name: "국민", icon: "🏦" },
    { id: "woori", name: "우리", icon: "🏦" },
    { id: "nh", name: "농협", icon: "🏦" },
    { id: "kakao", name: "카카오", icon: "🏦" },
    { id: "toss", name: "토스", icon: "🏦" },
    { id: "ibk", name: "IBK", icon: "🏦" },
  ],
  cards: [
    { id: "hyundai", name: "현대", icon: "💳" },
    { id: "samsung", name: "삼성", icon: "💳" },
    { id: "shinhan-card", name: "신한", icon: "💳" },
    { id: "kb-card", name: "국민", icon: "💳" },
    { id: "lotte", name: "롯데", icon: "💳" },
    { id: "bc", name: "BC", icon: "💳" },
  ],
  securities: [
    { id: "mirae", name: "미래", icon: "📈" },
    { id: "kis", name: "한투", icon: "📈" },
    { id: "nh-inv", name: "NH투자", icon: "📈" },
    { id: "samsung-sec", name: "삼성", icon: "📈" },
  ]
};

const ALL_IDS = [
  ...INSTITUTIONS.banks.map(i => i.id),
  ...INSTITUTIONS.cards.map(i => i.id),
  ...INSTITUTIONS.securities.map(i => i.id)
];

export default function InstitutionSelectionStep({ onNext }: InstitutionSelectionStepProps) {
  const [selected, setSelected] = useState<string[]>([]);

  const toggleAll = () => {
    if (selected.length === ALL_IDS.length) {
      setSelected([]);
    } else {
      setSelected(ALL_IDS);
    }
  };

  const toggleOne = (id: string) => {
    setSelected(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const isAllSelected = selected.length === ALL_IDS.length;

  return (
    <div className="flex-1 flex flex-col px-5 pt-8 pb-6 relative h-full bg-background -mx-6">
      <div className="flex justify-between items-start mb-1 px-1">
        <h1 className="text-lg font-bold text-foreground">연동할 금융기관을<br />선택하세요</h1>
        <button 
          onClick={toggleAll}
          className={`flex items-center gap-1 px-2.5 py-1.5 rounded-full transition-all ${
            isAllSelected ? 'bg-primary text-white' : 'bg-secondary text-muted-foreground'
          }`}
        >
          <CheckCircle2 className="w-3 h-3" />
          <span className="text-[10px] font-bold tracking-tight">전체 선택</span>
        </button>
      </div>
      <p className="text-muted-foreground mb-6 text-xs px-1 tracking-tight">거래 내역을 자동으로 동기화합니다.</p>

      <div className="flex-1 overflow-y-auto pr-1">
        <div className="space-y-5 pb-32">
          {/* Banks */}
          <div>
            <h2 className="text-[9px] font-black text-slate-300 uppercase tracking-[0.15em] mb-2 px-1">Banks</h2>
            <div className="grid grid-cols-5 gap-1.5">
              {INSTITUTIONS.banks.map((item) => (
                <button
                  key={item.id}
                  onClick={() => toggleOne(item.id)}
                  className={`relative flex flex-col items-center justify-center aspect-square rounded-lg border transition-all ${
                    selected.includes(item.id) 
                      ? 'bg-primary/5 border-primary shadow-sm' 
                      : 'bg-white border-slate-100 active:bg-slate-50'
                  }`}
                >
                  <span className="text-lg mb-0.5">{item.icon}</span>
                  <span className={`text-[9px] font-bold truncate px-0.5 w-full text-center ${selected.includes(item.id) ? 'text-primary' : 'text-slate-500'}`}>
                    {item.name}
                  </span>
                  {selected.includes(item.id) && (
                    <div className="absolute top-0.5 right-0.5 w-3 h-3 rounded-full bg-primary flex items-center justify-center">
                      <Check className="w-2 h-2 text-white stroke-[5]" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Cards */}
          <div>
            <h2 className="text-[9px] font-black text-slate-300 uppercase tracking-[0.15em] mb-2 px-1">Cards</h2>
            <div className="grid grid-cols-5 gap-1.5">
              {INSTITUTIONS.cards.map((item) => (
                <button
                  key={item.id}
                  onClick={() => toggleOne(item.id)}
                  className={`relative flex flex-col items-center justify-center aspect-square rounded-lg border transition-all ${
                    selected.includes(item.id) 
                      ? 'bg-primary/5 border-primary shadow-sm' 
                      : 'bg-white border-slate-100 active:bg-slate-50'
                  }`}
                >
                  <span className="text-lg mb-0.5">{item.icon}</span>
                  <span className={`text-[9px] font-bold truncate px-0.5 w-full text-center ${selected.includes(item.id) ? 'text-primary' : 'text-slate-500'}`}>
                    {item.name}
                  </span>
                  {selected.includes(item.id) && (
                    <div className="absolute top-0.5 right-0.5 w-3 h-3 rounded-full bg-primary flex items-center justify-center">
                      <Check className="w-2 h-2 text-white stroke-[5]" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Securities */}
          <div>
            <h2 className="text-[9px] font-black text-slate-300 uppercase tracking-[0.15em] mb-2 px-1">Securities</h2>
            <div className="grid grid-cols-5 gap-1.5">
              {INSTITUTIONS.securities.map((item) => (
                <button
                  key={item.id}
                  onClick={() => toggleOne(item.id)}
                  className={`relative flex flex-col items-center justify-center aspect-square rounded-lg border transition-all ${
                    selected.includes(item.id) 
                      ? 'bg-primary/5 border-primary shadow-sm' 
                      : 'bg-white border-slate-100 active:bg-slate-50'
                  }`}
                >
                  <span className="text-lg mb-0.5">{item.icon}</span>
                  <span className={`text-[9px] font-bold truncate px-0.5 w-full text-center ${selected.includes(item.id) ? 'text-primary' : 'text-slate-500'}`}>
                    {item.name}
                  </span>
                  {selected.includes(item.id) && (
                    <div className="absolute top-0.5 right-0.5 w-3 h-3 rounded-full bg-primary flex items-center justify-center">
                      <Check className="w-2 h-2 text-white stroke-[5]" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <BottomCTA 
        onClick={() => onNext(selected)} 
        disabled={selected.length === 0}
      >
        연동하기
      </BottomCTA>
    </div>
  );
}
