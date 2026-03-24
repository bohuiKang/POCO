import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ChevronLeft, 
  Plus, 
  ShieldCheck, 
  AlertCircle
} from 'lucide-react';
import { useAccountStore } from '@/store/useAccountStore';

export default function LinkedAccountsPage() {
  const navigate = useNavigate();
  const { accounts, fetchAccounts, isLoading } = useAccountStore();

  useEffect(() => {
    fetchAccounts();
  }, [fetchAccounts]);


  const getBankColor = (bankName: string) => {
    if (bankName.includes('카카오')) return 'bg-yellow-400 text-black';
    if (bankName.includes('토스')) return 'bg-blue-600 text-white';
    if (bankName.includes('신한')) return 'bg-blue-800 text-white';
    if (bankName.includes('국민') || bankName.includes('KB')) return 'bg-yellow-500 text-black';
    if (bankName.includes('농협') || bankName.includes('NH')) return 'bg-green-600 text-white';
    return 'bg-slate-200 text-slate-600';
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50/50 -mx-4 pb-20 animate-in fade-in slide-in-from-right-4 duration-500">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-xl px-4 py-4 flex items-center gap-2 border-b border-slate-200/60">
        <button 
          onClick={() => navigate(-1)}
          className="p-2 -ml-1 hover:bg-slate-100 rounded-xl transition-colors"
        >
          <ChevronLeft className="w-6 h-6 text-foreground" />
        </button>
        <h1 className="text-lg font-black text-foreground tracking-tight">연동 계좌 관리</h1>
      </header>

      {/* Account List */}
      <div className="px-6 py-6 space-y-4 flex-1">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-[11px] font-black text-slate-400 uppercase tracking-widest">연동된 계좌 {accounts.length}개</h2>
          <div className="flex items-center gap-1.5 px-2 py-1 bg-green-50 rounded-lg">
            <ShieldCheck className="w-3 h-3 text-green-500" />
            <span className="text-[10px] font-black text-green-600 uppercase tracking-tighter">Secure Sync</span>
          </div>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 animate-pulse">
            <div className="w-12 h-12 bg-muted rounded-full mb-4" />
            <div className="w-24 h-3 bg-muted rounded" />
          </div>
        ) : accounts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 px-8 text-center bg-white rounded-3xl border border-dashed border-slate-200">
            <AlertCircle className="w-10 h-10 text-slate-300 mb-4" />
            <p className="text-sm font-bold text-slate-400">연동된 계좌가 없습니다.<br />새로운 금융기관을 연결해보세요.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {accounts.map(account => (
              <div 
                key={account.id} 
                className="group relative flex items-center justify-between p-5 bg-white rounded-[28px] border border-slate-200/60 shadow-sm hover:border-primary/30 transition-all active:scale-[0.99]"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-2xl ${getBankColor(account.bankName)} flex items-center justify-center font-black text-xs shadow-sm`}>
                    {account.bankName.slice(0, 2)}
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <p className="text-[15px] font-bold text-foreground tracking-tight">{account.name}</p>
                      {account.main && (
                        <span className="text-[9px] bg-primary/10 text-primary px-1.5 py-0.5 rounded-md font-black uppercase tracking-tighter">주거래</span>
                      )}
                    </div>
                    <p className="text-[11px] font-bold text-slate-400 tracking-tight">{account.bankName} · {account.accountNo}</p>
                    <p className="text-[13px] font-black text-foreground">
                      {account.accountBalance.toLocaleString()}원
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Floating Add Button */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 w-full max-w-md px-6">
        <button 
          onClick={() => navigate('/onboarding')}
          className="w-full h-14 bg-slate-900 text-white rounded-2xl font-black flex items-center justify-center gap-2 shadow-xl shadow-slate-900/20 active:scale-[0.98] transition-all"
        >
          <Plus className="w-5 h-5" />
          새로운 계좌 연결하기
        </button>
      </div>
    </div>
  );
}
