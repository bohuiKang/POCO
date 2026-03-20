import { useState } from "react";
import { Landmark, Check } from "lucide-react";
import BottomCTA from "@/components/common/BottomCTA";

interface Account {
  id: string;
  bank: string;
  accountNum: string;
  balance: number;
}

interface MainAccountSelectionStepProps {
  onNext: (accountId: string) => void;
}

const MOCK_ACCOUNTS: Account[] = [
  { id: "1", bank: "하나은행", accountNum: "123-456789-00101", balance: 1250000 },
  { id: "2", bank: "신한은행", accountNum: "110-222-333333", balance: 450000 },
  { id: "3", bank: "국민은행", accountNum: "444402-01-555555", balance: 890000 },
];

export default function MainAccountSelectionStep({ onNext }: MainAccountSelectionStepProps) {
  const [selectedId, setSelectedId] = useState<string>("");

  return (
    <div className="flex-1 flex flex-col px-6 pt-10 pb-6 relative h-full bg-background -mx-6">
      <h1 className="text-xl font-bold text-foreground mb-2">주거래 계좌를 선택하세요</h1>
      <p className="text-muted-foreground mb-8 text-sm">연동된 계좌 중 급여 입금과 체크카드 결제에<br />사용할 계좌를 선택해주세요.</p>

      <div className="flex-1 space-y-3">
        {MOCK_ACCOUNTS.map((acc) => (
          <button
            key={acc.id}
            onClick={() => setSelectedId(acc.id)}
            className={`w-full p-5 rounded-2xl border text-left transition-all flex items-center gap-4 ${
              selectedId === acc.id 
                ? 'bg-primary/5 border-primary shadow-sm' 
                : 'bg-white border-slate-100 active:bg-slate-50'
            }`}
          >
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
              selectedId === acc.id ? 'bg-primary/10 text-primary' : 'bg-slate-100 text-slate-400'
            }`}>
              <Landmark className="w-6 h-6" />
            </div>
            
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-foreground mb-0.5">{acc.bank}</p>
              <p className="text-xs text-muted-foreground truncate">{acc.accountNum}</p>
            </div>

            <div className="text-right">
              <p className="text-sm font-black text-foreground">{acc.balance.toLocaleString()}원</p>
              {selectedId === acc.id && (
                <div className="flex justify-end mt-1">
                  <div className="bg-primary text-white p-0.5 rounded-full">
                    <Check className="w-3 h-3 stroke-[4]" />
                  </div>
                </div>
              )}
            </div>
          </button>
        ))}
      </div>

      <BottomCTA 
        onClick={() => onNext(selectedId)} 
        disabled={!selectedId}
      >
        선택 완료
      </BottomCTA>
    </div>
  );
}
