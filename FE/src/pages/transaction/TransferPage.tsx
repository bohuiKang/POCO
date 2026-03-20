import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ChevronLeft, ArrowRightLeft, CheckCircle2, UserPlus, Search } from "lucide-react";
import { PATHS } from "@/router/paths";
import { useAccountStore } from "@/store/useAccountStore";
import PinPad from "@/components/poco/auth/PinPad";
import BottomCTA from "@/components/common/BottomCTA";

type TransferStep = "account" | "manual" | "amount" | "pin" | "result";

const MAJOR_BANKS = ["POCO", "카카오뱅크", "토스뱅크", "KB국민", "신한", "우리", "하나", "NH농협"];

export default function TransferPage() {
  const navigate = useNavigate();
  const { accountId } = useParams<{ accountId: string }>();
  const { accounts, budgets, fetchAccounts } = useAccountStore();

  const [step, setStep] = useState<TransferStep>("account");
  const [withdrawalAccount, setWithdrawalAccount] = useState<any>(null);
  const [depositAccount, setDepositAccount] = useState<any>(null);
  const [manualAccount, setManualAccount] = useState({ bankName: "", accountNumber: "" });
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
        // If coming from a category account, withdrawal is category, deposit is primary
        setWithdrawalAccount(category);
        setDepositAccount(primary);
        setStep("amount"); 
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
    const toName = depositAccount ? (depositAccount.name || depositAccount.accountName) : `${manualAccount.bankName} ${manualAccount.accountNumber}`;
    
    setTransferResult({ amount: numericAmount, to: toName });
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
          <div className="px-6 pt-4 space-y-8 h-[calc(100vh-80px)] overflow-y-auto pb-20">
            <h1 className="text-2xl font-black text-foreground leading-tight">어디로 돈을 보낼까요?</h1>
            
            <div className="space-y-8">
              {/* Manual Input Trigger (Only for Primary Account) */}
              {withdrawalAccount?.isPrimary && (
                <button 
                  onClick={() => setStep("manual")}
                  className="w-full flex items-center gap-4 p-5 bg-primary/5 border-2 border-primary/10 rounded-[2rem] hover:bg-primary/10 transition-all group"
                >
                  <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20 group-hover:scale-110 transition-transform">
                    <UserPlus className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-black text-primary">직접 입력</p>
                    <p className="text-[11px] font-bold text-primary/60">은행과 계좌번호를 직접 입력해요</p>
                  </div>
                </button>
              )}

              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 ml-1">내 통장으로 이체</p>
                <div className="space-y-3">
                  {budgets.map((b) => (
                    <button 
                      key={b.name}
                      onClick={() => {
                        setDepositAccount(b);
                        setStep("amount");
                      }}
                      className="w-full flex items-center justify-between p-5 bg-white border border-slate-100 rounded-[2rem] hover:border-primary/30 hover:shadow-lg hover:shadow-slate-200/50 transition-all text-left shadow-sm active:scale-[0.98]"
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-2xl ${b.color || 'bg-slate-100'} flex items-center justify-center shadow-inner`}>
                          <span className="text-[10px] font-black text-white/50">{b.name[0]}</span>
                        </div>
                        <div>
                          <p className="text-sm font-black text-slate-800">{b.name}</p>
                          <p className="text-[11px] font-bold text-slate-400">{b.bankName} {b.accountNumber}</p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      case "manual":
        return (
          <div className="px-6 pt-4 flex flex-col h-[calc(100vh-80px)] overflow-hidden">
            <div className="mb-10">
              <h1 className="text-2xl font-black text-foreground">받는 분의 계좌를<br />입력해주세요</h1>
            </div>

            <div className="space-y-8 flex-1">
              <div className="space-y-4">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">은행 선택</p>
                <div className="grid grid-cols-4 gap-2">
                  {MAJOR_BANKS.map(bank => (
                    <button
                      key={bank}
                      onClick={() => setManualAccount(prev => ({ ...prev, bankName: bank }))}
                      className={`h-12 rounded-xl text-[11px] font-bold transition-all border ${
                        manualAccount.bankName === bank 
                          ? "bg-slate-900 border-slate-900 text-white shadow-lg" 
                          : "bg-white border-slate-100 text-slate-600 hover:border-slate-300"
                      }`}
                    >
                      {bank}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">계좌번호 입력</p>
                <div className="relative group">
                  <input 
                    type="text"
                    value={manualAccount.accountNumber}
                    onChange={(e) => setManualAccount(prev => ({ ...prev, accountNumber: e.target.value.replace(/[^0-9]/g, "") }))}
                    placeholder="숫자만 입력해 주세요"
                    className="w-full h-16 bg-slate-50 border-2 border-transparent focus:border-primary/30 focus:bg-white rounded-2xl px-6 font-bold text-lg outline-none transition-all placeholder:text-slate-300"
                  />
                  <div className="absolute right-6 top-1/2 -translate-y-1/2">
                    <Search className={`w-5 h-5 transition-colors ${manualAccount.accountNumber ? 'text-primary' : 'text-slate-300'}`} />
                  </div>
                </div>
              </div>
            </div>

            <BottomCTA 
              disabled={!manualAccount.bankName || !manualAccount.accountNumber}
              onClick={() => setStep("amount")}
            >
              다음
            </BottomCTA>
          </div>
        );

      case "amount":
        return (
          <div className="px-6 pt-4 flex flex-col h-[calc(100vh-80px)]">
            <div className="mb-10">
              <div className="flex items-center gap-2 text-[11px] font-black text-slate-400 mb-4 bg-slate-50 w-fit px-3 py-1.5 rounded-full">
                <span>{withdrawalAccount?.name || withdrawalAccount?.accountName}</span>
                <ArrowRightLeft className="w-3 h-3 text-slate-300" />
                <span>
                  {depositAccount ? (depositAccount.name || depositAccount.accountName) : `${manualAccount.bankName} ${manualAccount.accountNumber}`}
                </span>
              </div>
              <h1 className="text-2xl font-black text-foreground">얼마를 보낼까요?</h1>
              <p className="text-sm font-bold text-slate-400 mt-2">잔액: {('currentBalance' in withdrawalAccount ? withdrawalAccount.currentBalance : withdrawalAccount.balance).toLocaleString()}원</p>
            </div>

            <div className="flex-1 flex flex-col items-center justify-center -mt-20">
              <div className="flex items-end gap-2 border-b-[4px] border-primary/10 focus-within:border-primary pb-3 w-full max-w-xs transition-colors group">
                <input 
                  autoFocus
                  type="text"
                  value={amount}
                  onChange={handleAmountChange}
                  placeholder="0"
                  className="bg-transparent text-5xl font-black text-center w-full outline-none placeholder:text-slate-100"
                />
                <span className="text-2xl font-black text-slate-900 mb-2">원</span>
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
          <div className="flex-1 -mt-16 relative z-30">
            <PinPad 
              mode="verify"
              onComplete={handleTransferExecute} 
            />
          </div>
        );

      case "result":
        return (
          <div className="px-6 pt-24 flex flex-col items-center h-full text-center">
            <div className="relative mb-10">
               <div className="w-24 h-24 bg-primary/10 rounded-[2.5rem] flex items-center justify-center animate-in zoom-in-50 duration-700">
                <CheckCircle2 className="w-12 h-12 text-primary" />
              </div>
              <div className="absolute -top-2 -right-2 w-8 h-8 bg-white rounded-full border-4 border-slate-50 flex items-center justify-center shadow-sm">
                <span className="text-xs">✨</span>
              </div>
            </div>
            
            <h1 className="text-3xl font-black text-slate-900 mb-4 tracking-tight">이체가 완료되었습니다</h1>
            
            <div className="p-8 bg-slate-50 rounded-[2.5rem] w-full mb-12 space-y-4">
               <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">To.</p>
                <p className="text-xl font-black text-slate-900 truncate">{transferResult?.to}</p>
               </div>
               <div className="w-full h-px bg-slate-200" />
               <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Amount</p>
                <p className="text-3xl font-black text-primary">{transferResult?.amount.toLocaleString()}원</p>
               </div>
            </div>

            <BottomCTA onClick={() => navigate(PATHS.HOME)}>
              홈으로 가기
            </BottomCTA>
          </div>
        );
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-background pb-safe overflow-hidden">
      {step !== "result" && step !== "pin" && renderHeader("이체")}
      {renderStep()}
    </div>
  );
}
