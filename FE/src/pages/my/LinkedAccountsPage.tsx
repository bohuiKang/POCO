import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Trash2 } from 'lucide-react';
import { useAccountStore } from '@/store/useAccountStore';

export default function LinkedAccountsPage() {
  const navigate = useNavigate();
  const { accounts, fetchAccounts, isLoading, removeAccount } = useAccountStore();

  useEffect(() => {
    fetchAccounts();
  }, [fetchAccounts]);

  const handleRemove = (accountId: string, isPrimary: boolean) => {
    if (isPrimary) {
      alert("주거래 계좌는 연동 해제할 수 없습니다. 주거래 통장 변경 후 해제해주세요.");
      return;
    }
    if (confirm("해당 통장 연동을 해제하시겠습니까?")) {
      removeAccount(accountId);
      alert("연동이 해제되었습니다.");
    }
  };

  return (
    <div className="flex flex-col h-full bg-background pb-4">
      <div className="flex items-center gap-2 p-4 mb-4">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-foreground hover:bg-secondary rounded-full transition-colors">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h1 className="text-xl font-bold text-foreground">연동 계좌 관리</h1>
      </div>

      <div className="px-6 flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="flex items-center justify-center p-10 text-muted-foreground">정보를 불러오는 중...</div>
        ) : accounts.length === 0 ? (
          <div className="text-center p-10 text-muted-foreground">연동된 계좌가 없습니다.</div>
        ) : (
          <div className="space-y-4">
            {accounts.map(account => (
              <div key={account.id} className="flex items-center justify-between p-4 bg-card rounded-2xl border border-border">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-bold text-muted-foreground">{account.bankName}</span>
                    {account.isPrimary && (
                      <span className="text-[10px] bg-primary/20 text-primary px-1.5 py-0.5 rounded font-bold">주거래</span>
                    )}
                  </div>
                  <p className="font-semibold text-foreground">{account.accountName}</p>
                </div>
                <button 
                  onClick={() => handleRemove(account.id, account.isPrimary)}
                  className="p-2 text-muted-foreground hover:text-destructive transition-colors rounded-full"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
