import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ShieldCheck, CheckCircle2 } from 'lucide-react';
import BottomCTA from '@/components/common/BottomCTA';
import { useAccountStore } from '@/store/useAccountStore';

export default function PrimaryAccountBasePage() {
  const navigate = useNavigate();
  const { 
    accounts, 
    primaryAccountBalanceThreshold, 
    setPrimaryAccountBalanceThreshold,
    setPrimaryAccount 
  } = useAccountStore();
  
  const [minBalance, setMinBalance] = useState("");

  useEffect(() => {
    if (primaryAccountBalanceThreshold) {
      setMinBalance(primaryAccountBalanceThreshold.toString());
    }
  }, [primaryAccountBalanceThreshold]);

  const displayValue = minBalance ? Number(minBalance).toLocaleString() : "";

  const handleSave = () => {
    setPrimaryAccountBalanceThreshold(Number(minBalance.replace(/,/g, '')));
    alert(`주거래 설정이 저장되었습니다.`);
    navigate(-1);
  };

  const getBankColor = (bankName: string) => {
    if (bankName.includes('카카오')) return 'bg-yellow-400 text-black';
    if (bankName.includes('토스')) return 'bg-blue-600 text-white';
    if (bankName.includes('신한')) return 'bg-blue-800 text-white';
    return 'bg-slate-200 text-slate-600';
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50/50 -mx-4 pb-4 animate-in fade-in slide-in-from-right-4 duration-500">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-xl px-4 py-4 flex items-center gap-2 border-b border-slate-200/60">
        <button 
          onClick={() => navigate(-1)}
          className="p-2 -ml-1 hover:bg-slate-100 rounded-xl transition-colors"
        >
          <ChevronLeft className="w-6 h-6 text-foreground" />
        </button>
        <h1 className="text-lg font-black text-foreground tracking-tight">주거래 계좌 설정</h1>
      </header>

      <div className="flex-1 px-6 py-8 space-y-10">
        {/* Account Selection */}
        <section className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-[11px] font-black text-slate-400 uppercase tracking-widest">급여 계좌 선택</h2>
            <p className="text-xs font-bold text-slate-400">급여가 입금되고 잉여금이 계산되는 메인 계좌입니다.</p>
          </div>

          <div className="space-y-3">
            {accounts.map(account => (
              <button 
                key={account.id}
                onClick={() => setPrimaryAccount(account.id)}
                className={`w-full flex items-center justify-between p-5 rounded-[28px] border-2 transition-all ${
                  account.isPrimary 
                    ? 'bg-white border-primary shadow-lg shadow-primary/5' 
                    : 'bg-white border-transparent shadow-sm hover:border-slate-200'
                }`}
              >
                <div className="flex items-center gap-4 text-left">
                  <div className={`w-11 h-11 rounded-2xl ${getBankColor(account.bankName)} flex items-center justify-center font-black text-[10px]`}>
                    {account.bankName.slice(0, 2)}
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-[15px] font-bold text-foreground tracking-tight">{account.accountName}</p>
                    <p className="text-[11px] font-bold text-slate-400 tracking-tight">{account.bankName} {account.accountNumberMasked}</p>
                  </div>
                </div>
                {account.isPrimary && (
                  <CheckCircle2 className="w-6 h-6 text-primary fill-primary/10" />
                )}
              </button>
            ))}
          </div>
        </section>

        {/* Threshold Setting */}
        <section className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-[11px] font-black text-slate-400 uppercase tracking-widest">최소 유지 잔액</h2>
            <p className="text-xs font-bold text-slate-400">계좌에 항상 남겨둘 최소한의 금액을 설정해주세요.</p>
          </div>

          <div className="relative">
            <input 
              type="text"
              value={displayValue}
              onChange={(e) => setMinBalance(e.target.value.replace(/[^0-9]/g, ''))}
              placeholder="0"
              className="w-full h-16 rounded-[28px] bg-white border border-slate-200/60 px-6 text-2xl font-black text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary/30 outline-none transition-all pr-12"
            />
            <span className="absolute right-6 top-1/2 -translate-y-1/2 font-bold text-slate-400">원</span>
          </div>

          <div className="flex items-center gap-3 p-4 bg-primary/5 rounded-2xl border border-primary/10">
            <ShieldCheck className="w-5 h-5 text-primary" />
            <p className="text-[11px] font-bold text-primary/80 leading-relaxed">
              설정하신 금액은 잉여 자산 계산에서 제외되어 자산 증식 과정에서도 항상 안전하게 유지됩니다.
            </p>
          </div>
        </section>
      </div>

      <div className="px-6 pb-8">
        <BottomCTA onClick={handleSave} disabled={!minBalance}>
          주거래 설정 저장하기
        </BottomCTA>
      </div>
    </div>
  );
}
