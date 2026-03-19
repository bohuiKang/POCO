import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  TrendingUp, 
  CheckCircle2,
  PiggyBank
} from "lucide-react";
import { useSalaryFlowStore } from "@/store/useSalaryFlowStore";
import { useInvestStore } from "@/store/useInvestStore";
import { AmountText } from "@/components/common/AmountText";
import { PATHS } from "@/router/paths";

export default function SalaryFlowSurplusPage() {
  const navigate = useNavigate();
  const { completeSurplus } = useSalaryFlowStore();
  const { surplusAssets, fetchSurplusData, transferSurplus } = useInvestStore();
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    fetchSurplusData();
  }, [fetchSurplusData]);

  const totalSurplus = surplusAssets.reduce((acc, curr) => acc + curr.amount, 0);

  const handleTransferAll = async () => {
    setIsProcessing(true);
    const amounts = surplusAssets.reduce((acc, curr) => {
      acc[curr.categoryId] = curr.amount;
      return acc;
    }, {} as Record<string, number>);
    
    await transferSurplus(amounts);
    setIsProcessing(false);
    setIsDone(true);
  };

  const handleKeepInAccount = () => {
    // Just mark as done without transferring
    setIsDone(true);
  };

  const handleNextStep = () => {
    completeSurplus();
    navigate(PATHS.HOME);
  };

  if (isDone) {
    return (
      <div className="flex flex-col min-h-[calc(100vh-80px)] px-6 py-12 animate-in fade-in zoom-in-95 duration-500">
        <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
            <CheckCircle2 className="w-10 h-10 text-green-500" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-black text-foreground">단계 완료</h1>
            <p className="text-muted-foreground text-sm font-medium">
              잉여 자산 정리가 완료되었습니다.<br />
              다음 단계로 이동해 주세요.
            </p>
          </div>
        </div>

        <button
          onClick={handleNextStep}
          className="w-full h-16 bg-primary text-white font-black rounded-2xl shadow-xl shadow-primary/20 flex items-center justify-center gap-2"
        >
          확인
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-[calc(100vh-80px)] px-6 py-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="mb-8">
        <h1 className="text-2xl font-black text-foreground leading-tight">
          지난달 남은 돈,<br />
          어떻게 할까요?
        </h1>
        <p className="text-muted-foreground text-sm font-medium mt-2">
          남은 잔액 <AmountText amount={totalSurplus} showSign={false} />원이 확인되었습니다.
        </p>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto max-h-[50vh] pr-1 mb-6">
        {surplusAssets.map((asset) => (
          <div 
            key={asset.categoryId}
            className="p-5 bg-white rounded-3xl border border-muted shadow-sm flex items-center justify-between"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-muted/50 rounded-2xl flex items-center justify-center text-xl">
                {asset.categoryName === "식비" ? "🍔" : asset.categoryName === "생활" ? "🏠" : "🛍️"}
              </div>
              <div>
                <p className="text-[11px] font-black text-muted-foreground uppercase tracking-tight">{asset.categoryName}</p>
                <p className="text-lg font-black text-foreground">
                  <AmountText amount={asset.amount} showSign={false} />
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="pt-6 space-y-3">
        <button
          onClick={handleTransferAll}
          disabled={isProcessing || surplusAssets.length === 0}
          className="w-full h-16 bg-primary text-white font-black rounded-2xl shadow-xl shadow-primary/20 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {isProcessing ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <TrendingUp className="w-5 h-5" />
              자산 불리기 시작 (증권 계좌로 입금)
            </>
          )}
        </button>

        <button
          onClick={handleKeepInAccount}
          disabled={isProcessing}
          className="w-full h-16 bg-muted text-foreground font-black rounded-2xl active:scale-[0.98] transition-all flex items-center justify-center gap-2"
        >
          <PiggyBank className="w-5 h-5" />
          통장에 그대로 두기
        </button>
      </div>
    </div>
  );
}
