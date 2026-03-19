import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { Input } from '@/components/ui/input';
import BottomCTA from '@/components/common/BottomCTA';
import { useAccountStore } from '@/store/useAccountStore';

export default function PrimaryAccountBasePage() {
  const navigate = useNavigate();
  const { primaryAccountBalanceThreshold, setPrimaryAccountBalanceThreshold } = useAccountStore();
  const [minBalance, setMinBalance] = useState("");

  useEffect(() => {
    if (primaryAccountBalanceThreshold) {
      setMinBalance(primaryAccountBalanceThreshold.toString());
    }
  }, [primaryAccountBalanceThreshold]);

  const displayValue = minBalance ? Number(minBalance).toLocaleString() : "";

  const handleSave = () => {
    setPrimaryAccountBalanceThreshold(Number(minBalance));
    alert(`주거래 통장 기본 잔액이 ${displayValue}원으로 설정되었습니다.`);
    navigate(-1);
  };

  return (
    <div className="flex flex-col h-full bg-background">
      <div className="flex items-center gap-2 p-4 mb-4">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-foreground hover:bg-secondary rounded-full transition-colors">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h1 className="text-xl font-bold text-foreground">주거래 통장 관리</h1>
      </div>

      <div className="flex-1 px-6 flex flex-col pt-4">
        <h2 className="text-xl font-bold text-foreground mb-2">항상 남겨둘 금액을 알려주세요</h2>
        <p className="text-muted-foreground mb-8">
          이 금액 밑으로 떨어지면 알림을 보내드릴게요.<br/>
          포코가 더 똑똑하게 돈을 나눌 수 있어요.
        </p>

        <div className="mb-auto">
          <label className="text-sm font-medium text-muted-foreground mb-2 block">기본 유지 잔액</label>
          <div className="relative">
            <Input 
              type="text"
              value={displayValue}
              onChange={(e) => setMinBalance(e.target.value.replace(/[^0-9]/g, ''))}
              placeholder="예: 500,000"
              className="h-14 rounded-xl bg-secondary border-0 px-4 text-lg font-bold pr-10"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-muted-foreground">원</span>
          </div>
        </div>

        <div className="pb-6">
          <BottomCTA onClick={handleSave} disabled={!minBalance}>
            설정 완료
          </BottomCTA>
        </div>
      </div>
    </div>
  );
}
