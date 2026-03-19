import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ChevronLeft, ArrowRightLeft, CheckCircle2 } from "lucide-react";
import { PATHS } from "@/router/paths";
import { useAccountStore } from "@/store/useAccountStore";
import PinPad from "@/components/poco/auth/PinPad";
import BottomCTA from "@/components/common/BottomCTA";

type TransferStep = "account" | "amount" | "pin" | "result";

export default function TransferPage() {
  const navigate = useNavigate();
  const { accountId } = useParams<{ accountId: string }>();
  const { accounts, budgets, fetchAccounts } = useAccountStore();

  const [step, setStep] = useState<TransferStep>("account");
  const [withdrawalAccount, setWithdrawalAccount] = useState<any>(null);
  const [depositAccount, setDepositAccount] = useState<any>(null);
  const [amount, setAmount] = useState("");
  const [transferResult, setTransferResult] = useState<{ amount: number; to: string } | null>(null);

  useEffect(() => {
    fetchAccounts();
  }, [fetchAccounts]);

  // Pre-fill accounts based on context
  useEffect(() => {
    if (accounts.length > 0 && budgets.length > 0) {
      const primary = accounts.find(a => a.isPrimary) || accounts[0];
      const category = budgets.find(b => b.name === accountId);

      if (category) {
        // If coming from a category account, default withdrawal is category, deposit is primary
        setWithdrawalAccount(category);
        setDepositAccount(primary);
        setStep("amount"); // Skip account selection if clear
      } else if (primary) {
        setWithdrawalAccount(primary);
      }
    }
  }, [accounts, budgets, accountId]);

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9]/g, "");
    setAmount(value ? Number(value).toLocaleString() : "");
  };

  const handleTransferExecute = () => {
    const numericAmount = Number(amount.replace(/,/g, ""));
    // In a real app, we'd call an API here.
    // For now, we simulate success.
    setTransferResult({ amount: numericAmount, to: depositAccount?.name || depositAccount?.accountName });
    setStep("result");
  };

  const renderHeader = (title: string) => (
    <div className="flex items-center px-4 py-4 sticky top-0 bg-background z-20">
      <button onClick={() => navigate(-1)} className="p-2 -ml-2 hover:bg-secondary rounded-full transition-colors">
        <ChevronLeft className="w-6 h-6" />
      </button>
      <span className="flex-1 text-center font-bold text-lg mr-6">{title}</span>
    </div>
  );

  const renderStep = () => {
    switch (step) {
      case "account":
        return (
          <div className="px-6 pt-4 space-y-8">
            <h1 className="text-2xl font-black text-foreground leading-tight">어디로 돈을 보낼까요?</h1>
            
            <div className="space-y-6">
              <div>
                <p className="text-xs font-bold text-muted-foreground mb-3 ml-1">입금 계좌 선택</p>
                <div className="space-y-3">
                  {budgets.map((b) => (
                    <button 
                      key={b.name}
                      onClick={() => {
                        setDepositAccount(b);
                        setStep("amount");
                      }}
                      className="w-full flex items-center justify-between p-4 bg-secondary/50 rounded-2xl hover:bg-secondary transition-colors text-left"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-full ${b.color || 'bg-primary'}`} />
                        <div>
                          <p className="text-sm font-bold">{b.name}</p>
                          <p className="text-[10px] text-muted-foreground">{b.bankName} {b.accountNumber}</p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      case "amount":
        return (
          <div className="px-6 pt-4 flex flex-col h-[calc(100vh-80px)]">
            <div className="mb-10">
              <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground mb-4">
                <span>{withdrawalAccount?.name || withdrawalAccount?.accountName}</span>
                <ArrowRightLeft className="w-3 h-3" />
                <span>{depositAccount?.name || depositAccount?.accountName}</span>
              </div>
              <h1 className="text-2xl font-black text-foreground">얼마를 보낼까요?</h1>
              <p className="text-sm text-muted-foreground mt-1">잔액: {('currentBalance' in withdrawalAccount ? withdrawalAccount.currentBalance : withdrawalAccount.balance).toLocaleString()}원</p>
            </div>

            <div className="flex-1 flex flex-col items-center justify-center -mt-20">
              <div className="flex items-end gap-2 border-b-2 border-primary pb-2 w-full max-w-xs">
                <input 
                  autoFocus
                  type="text"
                  value={amount}
                  onChange={handleAmountChange}
                  placeholder="0"
                  className="bg-transparent text-4xl font-black text-center w-full outline-none placeholder:text-muted/30"
                />
                <span className="text-2xl font-bold mb-1">원</span>
              </div>
            </div>

            <BottomCTA 
              disabled={!amount || Number(amount.replace(/,/g, "")) <= 0}
              onClick={() => setStep("pin")}
            >
              다음
            </BottomCTA>
          </div>
        );

      case "pin":
        return (
          <div className="flex-1">
            <PinPad 
              title="이체 인증" 
              description="비밀번호 6자리를 입력하여 이체를 완료하세요"
              onComplete={handleTransferExecute} 
            />
          </div>
        );

      case "result":
        return (
          <div className="px-6 pt-20 flex flex-col items-center h-full text-center">
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-6 animate-in zoom-in-50 duration-500">
              <CheckCircle2 className="w-12 h-12 text-primary" />
            </div>
            <h1 className="text-2xl font-black text-foreground mb-2">이체가 완료되었습니다</h1>
            <p className="text-muted-foreground mb-12">
              <span className="font-bold text-foreground">{transferResult?.to}</span>님에게<br />
              <span className="font-bold text-foreground">{transferResult?.amount.toLocaleString()}원</span>을 보냈어요
            </p>

            <BottomCTA onClick={() => navigate(PATHS.HOME)}>
              확인
            </BottomCTA>
          </div>
        );
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-background pb-safe">
      {step !== "result" && renderHeader(step === "pin" ? "인증" : "이체")}
      {renderStep()}
    </div>
  );
}
