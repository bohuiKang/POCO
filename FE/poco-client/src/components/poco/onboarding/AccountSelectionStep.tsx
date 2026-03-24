import { useEffect, useState } from "react";
import { Landmark, Check } from "lucide-react";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { useAuthStore } from "@/store/useAuthStore";
import { onboardingService } from "@/services/onboardingService";
import BottomCTA from "@/components/common/BottomCTA";

interface Account {
  accountId: number;
  accountNo: string;
  bankName: string;
  accountName: string;
  accountBalance: number;
  isMain: boolean;
}

export const AccountSelectionStep = () => {
  const { setStep } = useOnboardingStore();
  const { userId } = useAuthStore();

  const [accounts, setAccounts] = useState<Account[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 계좌 목록 불러오기
  useEffect(() => {
    if (!userId) return;

    const fetchAccounts = async () => {
      try {
        const res = await onboardingService.getAccounts(userId);
        // API 응답: { data: Account[] } 또는 Account[]
        const list: Account[] = Array.isArray(res) ? res : res?.data ?? [];
        setAccounts(list);
        // 이미 주거래 계좌로 설정된 계좌가 있으면 기본 선택
        const main = list.find((a: Account) => a.isMain);
        if (main) setSelectedId(main.accountId);
      } catch {
        setError("계좌 목록을 불러오지 못했습니다.");
      } finally {
        setLoading(false);
      }
    };

    fetchAccounts();
  }, [userId]);

  const handleConfirm = async () => {
    if (!userId || selectedId === null) return;
    try {
      setSubmitting(true);
      await onboardingService.setMainAccount(userId, selectedId);
      setStep("SALARY_SETUP");
    } catch {
      alert("주거래 계좌 설정에 실패했습니다. 다시 시도해주세요.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col px-6 pt-10 pb-6 min-h-[100dvh] bg-background relative">
      <div className="flex-1 pb-32 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <h1 className="text-xl font-bold text-foreground mb-2">
          주거래 계좌를 선택하세요
        </h1>
        <p className="text-muted-foreground mb-8 text-sm">
          연동된 계좌 중 급여 입금과 체크카드 결제에
          <br />
          사용할 계좌를 선택해주세요.
        </p>

        {/* 로딩 */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-16 gap-4">
            <div className="w-10 h-10 rounded-full border-4 border-primary border-t-transparent animate-spin" />
            <p className="text-sm text-muted-foreground">계좌 정보를 불러오는 중...</p>
          </div>
        )}

        {/* 에러 */}
        {!loading && error && (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <p className="text-sm text-destructive">{error}</p>
            <button
              className="text-primary text-sm underline"
              onClick={() => window.location.reload()}
            >
              다시 시도
            </button>
          </div>
        )}

        {/* 계좌 목록 */}
        {!loading && !error && accounts.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16">
            <p className="text-sm text-muted-foreground">
              연동된 계좌가 없습니다.
            </p>
          </div>
        )}

        {!loading && !error && accounts.length > 0 && (
          <div className="space-y-3">
            {accounts.map((acc) => (
              <button
                key={acc.accountId}
                onClick={() => setSelectedId(acc.accountId)}
                className={`w-full p-5 rounded-2xl border text-left transition-all flex items-center gap-4 active:scale-[0.99] ${
                  selectedId === acc.accountId
                    ? "bg-primary/5 border-primary shadow-sm"
                    : "bg-card border-border hover:border-primary/40"
                }`}
              >
                {/* 아이콘 */}
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                    selectedId === acc.accountId
                      ? "bg-primary/10 text-primary"
                      : "bg-slate-100 text-slate-400"
                  }`}
                >
                  <Landmark className="w-6 h-6" />
                </div>

                {/* 계좌 정보 */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-foreground mb-0.5">
                    {acc.bankName}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {acc.accountName} · {acc.accountNo}
                  </p>
                </div>

                {/* 잔액 + 체크 */}
                <div className="text-right shrink-0">
                  <p className="text-sm font-black text-foreground">
                    {(acc.accountBalance ?? 0).toLocaleString()}원
                  </p>
                  {selectedId === acc.accountId && (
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
        )}
      </div>

      {/* CTA */}
      <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-background via-background to-transparent z-20 flex flex-col items-center">
        <BottomCTA
          onClick={handleConfirm}
          disabled={selectedId === null || submitting || loading}
        >
          {submitting ? "저장 중..." : "선택 완료"}
        </BottomCTA>
      </div>
    </div>
  );
};
