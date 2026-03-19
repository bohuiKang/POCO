import { useState } from "react";
import { Building2 } from "lucide-react";
import BottomCTA from "@/components/common/BottomCTA";

interface AccountSelectionStepProps {
  onNext: (selectedBanks: string[]) => void;
}

export default function AccountSelectionStep({ onNext }: AccountSelectionStepProps) {
  const [selectedBanks, setSelectedBanks] = useState<string[]>([]);
  
  const banks = [
    { id: 'kb', name: 'KB국민' }, { id: 'shinhan', name: '신한' }, { id: 'woori', name: '우리' },
    { id: 'hana', name: '하나' }, { id: 'nh', name: 'NH농협' }, { id: 'ibk', name: 'IBK기업' },
    { id: 'kakao', name: '카카오뱅크' }, { id: 'toss', name: '토스뱅크' },
  ];

  const toggleBank = (id: string) => 
    setSelectedBanks(prev => prev.includes(id) ? prev.filter(b => b !== id) : [...prev, id]);

  return (
    <div className="flex-1 flex flex-col pt-10">
      <h1 className="text-xl font-bold text-foreground mb-2">주로 사용하는 계좌를<br />선택해주세요</h1>
      <p className="text-muted-foreground mb-8">연동할 금융기관을 선택해주세요</p>

      <div className="grid grid-cols-4 gap-3 mb-auto">
        {banks.map(bank => (
          <button
            key={bank.id}
            onClick={() => toggleBank(bank.id)}
            className={`aspect-square rounded-2xl flex flex-col items-center justify-center gap-2 transition-all active:scale-95 ${
              selectedBanks.includes(bank.id) 
                ? 'bg-primary/10 border-2 border-primary' 
                : 'bg-secondary border-2 border-transparent hover:border-primary/50'
            }`}
          >
            <Building2 className={`w-6 h-6 ${selectedBanks.includes(bank.id) ? 'text-primary' : 'text-muted-foreground'}`} />
            <span className={`text-xs font-medium ${selectedBanks.includes(bank.id) ? 'text-primary' : 'text-muted-foreground'}`}>
              {bank.name}
            </span>
          </button>
        ))}
      </div>
      <BottomCTA onClick={() => onNext(selectedBanks)} disabled={selectedBanks.length === 0}>
        다음
      </BottomCTA>
    </div>
  );
}
