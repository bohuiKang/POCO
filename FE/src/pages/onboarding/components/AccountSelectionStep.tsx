import { useState } from "react";
import { Building2, CreditCard, TrendingUp, CheckCircle2 } from "lucide-react";
import BottomCTA from "@/components/common/BottomCTA";

interface AccountSelectionStepProps {
  onNext: (selectedInstitutions: string[]) => void;
}

const INSTITUTIONS = {
  banks: [
    { id: 'kb', name: 'KB국민', icon: Building2 },
    { id: 'shinhan', name: '신한', icon: Building2 },
    { id: 'woori', name: '우리', icon: Building2 },
    { id: 'hana', name: '하나', icon: Building2 },
    { id: 'nh', name: 'NH농협', icon: Building2 },
    { id: 'kakao', name: '카카오뱅크', icon: Building2 }
  ],
  cards: [
    { id: 'samsung-card', name: '삼성카드', icon: CreditCard },
    { id: 'hyundai-card', name: '현대카드', icon: CreditCard },
  ],
  stocks: [
    { id: 'samsung-sec', name: '삼성증권', icon: TrendingUp },
    { id: 'kiwoom', name: '키움증권', icon: TrendingUp },
  ]
};

export default function AccountSelectionStep({ onNext }: AccountSelectionStepProps) {
  const [selected, setSelected] = useState<string[]>([]);
  
  const allIds = [
    ...INSTITUTIONS.banks, 
    ...INSTITUTIONS.cards, 
    ...INSTITUTIONS.stocks
  ].map(i => i.id);

  const toggleInst = (id: string) => 
    setSelected(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);

  const toggleAll = () => {
    if (selected.length === allIds.length) {
      setSelected([]);
    } else {
      setSelected(allIds);
    }
  };

  const renderGrid = (items: typeof INSTITUTIONS.banks) => (
    <div className="grid grid-cols-3 gap-3 mb-6">
      {items.map(inst => (
        <button
          key={inst.id}
          onClick={() => toggleInst(inst.id)}
          className={`aspect-[4/3] rounded-2xl flex flex-col items-center justify-center gap-2 transition-all active:scale-95 ${
            selected.includes(inst.id) 
              ? 'bg-primary/10 border-2 border-primary' 
              : 'bg-secondary border-2 border-transparent hover:border-primary/50'
          }`}
        >
          <inst.icon className={`w-6 h-6 ${selected.includes(inst.id) ? 'text-primary' : 'text-muted-foreground'}`} />
          <span className={`text-xs font-bold ${selected.includes(inst.id) ? 'text-primary' : 'text-muted-foreground'}`}>
            {inst.name}
          </span>
        </button>
      ))}
    </div>
  );

  const [agreed, setAgreed] = useState(false);

  return (
    <div className="flex-1 flex flex-col pt-10 pb-6 relative h-full bg-background overflow-y-auto">
      <h1 className="text-xl font-bold text-foreground mb-2 shrink-0">연동할 금융기관을<br />선택해주세요</h1>
      <p className="text-muted-foreground mb-6 text-sm shrink-0">마이데이터를 통해 흩어진 자산을 모아볼게요.</p>

      <button 
        onClick={toggleAll}
        className="flex items-center gap-2 mb-6 p-4 rounded-xl bg-secondary w-full transition-colors hover:bg-secondary/80 shrink-0"
      >
        <CheckCircle2 className={`w-5 h-5 ${selected.length === allIds.length ? 'text-primary' : 'text-muted-foreground'}`} />
        <span className="font-bold text-sm text-foreground">전체 선택</span>
      </button>

      <div className="mb-auto">
        <h2 className="text-sm font-bold text-muted-foreground mb-3 px-1">은행</h2>
        {renderGrid(INSTITUTIONS.banks)}

        <h2 className="text-sm font-bold text-muted-foreground mb-3 px-1">카드</h2>
        {renderGrid(INSTITUTIONS.cards)}

        <h2 className="text-sm font-bold text-muted-foreground mb-3 px-1">증권</h2>
        {renderGrid(INSTITUTIONS.stocks)}
      </div>

      <div className="mt-6 pt-4 bg-background border-t border-border">
        <label className="flex items-center gap-3 mb-4 cursor-pointer px-1">
          <button 
            onClick={() => setAgreed(!agreed)}
            className={`w-6 h-6 flex items-center justify-center rounded-full border-2 transition-colors ${agreed ? 'bg-primary border-primary' : 'bg-transparent border-slate-300'}`}
          >
           {agreed && <CheckCircle2 className="w-5 h-5 text-white absolute" />}
          </button>
          <span className="text-sm font-medium text-foreground">
            [필수] 마이데이터 서비스 이용약관 동의
          </span>
        </label>

        <BottomCTA onClick={() => onNext(selected)} disabled={selected.length === 0 || !agreed}>
          {selected.length > 0 ? `${selected.length}개 연동하기` : '동의하고 다음'}
        </BottomCTA>
      </div>
    </div>
  );
}
