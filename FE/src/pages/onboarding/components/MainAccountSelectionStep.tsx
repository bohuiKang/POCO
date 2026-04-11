import { useState, useEffect } from "react";
import { Landmark, Check } from "lucide-react";
import BottomCTA from "@/components/common/BottomCTA";
import { useAuthStore } from "@/store/useAuthStore";
import { fetchAccountsByUserId, setMainAccount, type AccountItem } from "@/services/accountService";

interface MainAccountSelectionStepProps {
  onNext: (accountId: string) => void;
}

export default function MainAccountSelectionStep({ onNext }: MainAccountSelectionStepProps) {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [accounts, setAccounts] = useState<AccountItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const userId = useAuthStore((state) => state.userId);

  useEffect(() => {
    if (!userId) {
      setError("로그인 정보를 불러올 수 없습니다.");
      setIsLoading(false);
      return;
    }

    fetchAccountsByUserId(userId)
      .then((data) => {
        console.log("[AccountStep] fetched data:", data);
        setAccounts(data);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error("[AccountStep] fetch error:", err);
        setError("계좌 목록을 불러오는데 실패했습니다.");
        setIsLoading(false);
      });
  }, [userId]);

  const handleComplete = async () => {
    if (!selectedId || !userId) return;
    try {
      await setMainAccount(userId, selectedId);
    } catch {
      // 주거래 계좌 설정 실패해도 다음 단계로 진행
    }
    onNext(String(selectedId));
  };

  console.log("[AccountStep] render state:", { isLoading, error, accountsLength: accounts.length, userId });

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center h-full bg-background -mx-6">
        <div className="w-10 h-10 rounded-full border-4 border-primary border-t-transparent animate-spin" />
        <p className="text-sm text-muted-foreground mt-4">계좌 목록을 불러오는 중...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center h-full bg-background -mx-6 px-6">
        <p className="text-sm text-destructive text-center">{error}</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col px-6 pt-10 pb-6 relative h-full bg-background -mx-6">
      <h1 className="text-xl font-bold text-foreground mb-2">주거래 계좌를 선택하세요</h1>
      <p className="text-muted-foreground mb-8 text-sm">연동된 계좌 중 급여 입금과 체크카드 결제에<br />사용할 계좌를 선택해주세요.</p>

      <div className="flex-1 space-y-3 overflow-y-auto">
        {accounts.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-10">연동된 계좌가 없습니다.</p>
        ) : (
          accounts.map((acc) => (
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
                <p className="text-sm font-bold text-foreground mb-0.5">{acc.bankName}</p>
                <p className="text-xs text-muted-foreground truncate">{acc.name}</p>
                <p className="text-xs text-muted-foreground truncate">{acc.accountNo}</p>
              </div>

              <div className="text-right">
                <p className="text-sm font-black text-foreground">{acc.accountBalance.toLocaleString()}원</p>
                {selectedId === acc.id && (
                  <div className="flex justify-end mt-1">
                    <div className="bg-primary text-white p-0.5 rounded-full">
                      <Check className="w-3 h-3 stroke-[4]" />
                    </div>
                  </div>
                )}
              </div>
            </button>
          ))
        )}
      </div>

      <BottomCTA
        onClick={handleComplete}
        disabled={!selectedId}
      >
        선택 완료
      </BottomCTA>
    </div>
  );
}

