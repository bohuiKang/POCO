import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, LogOut, ChevronRight, Star } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { fetchUserInfo, fetchAccounts, setMainAccount } from '@/services/myService';
import { authService } from '@/services/authService';
import type { UserInfo, AccountInfo } from '@/services/myService';
import PageContainer from '@/components/common/PageContainer';
import { PATHS } from '@/router/paths';

export default function MyPage() {
  const navigate = useNavigate();
  const { clearAuth } = useAuthStore();
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [accounts, setAccounts] = useState<AccountInfo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAccounts, setShowAccounts] = useState(false);

  useEffect(() => {
    const load = async () => {
      const [user, accs] = await Promise.all([fetchUserInfo(), fetchAccounts()]);
      setUserInfo(user);
      setAccounts(accs);
      setIsLoading(false);
    };
    load();
  }, []);

  const handleSetMain = async (accountId: number) => {
    await setMainAccount(accountId);
    const accs = await fetchAccounts();
    setAccounts(accs);
  };

  const handleLogout = async () => {
    try {
      await authService.logout();
    } catch (e) {
      console.error("로그아웃 실패:", e);
    }
    clearAuth();
    navigate(PATHS.ONBOARDING, { replace: true });
  };

  const formatPhone = (phone: string) =>
    phone.replace(/^(\d{3})(\d{3,4})(\d{4})$/, '$1-$2-$3');

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-background">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <PageContainer className="bg-background min-h-screen pb-24">
      {/* 프로필 헤더 */}
      <div className="bg-white rounded-3xl p-6 mb-4 shadow-sm border border-slate-100">
        <div className="flex items-center gap-4">
          <div className="flex-1 min-w-0">
            <p className="text-lg font-semibold text-foreground truncate">
              {userInfo?.name ?? '사용자'}
            </p>
            <p className="text-sm text-muted-foreground">
              {userInfo?.phoneNumber ? formatPhone(userInfo.phoneNumber) : '-'}
            </p>
          </div>
        </div>

        {userInfo?.salaryAmount && (
          <div className="mt-4 flex gap-3">
            <div className="flex-1 bg-slate-50 rounded-2xl p-3 text-center">
              <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-widest mb-1">월 급여</p>
              <p className="text-sm font-semibold text-foreground">
                {userInfo.salaryAmount.toLocaleString()}원
              </p>
            </div>
            <div className="flex-1 bg-slate-50 rounded-2xl p-3 text-center">
              <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-widest mb-1">급여일</p>
              <p className="text-sm font-semibold text-foreground">
                매월 {userInfo.salaryDay}일
              </p>
            </div>
          </div>
        )}
      </div>

      {/* 연동 계좌 */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 mb-4 overflow-hidden">
        <button
          onClick={() => setShowAccounts((prev) => !prev)}
          className="w-full flex items-center gap-3 px-5 py-4 text-left hover:bg-slate-50 transition-colors"
        >
          <CreditCard className="w-4 h-4 text-primary" />
          <span className="flex-1 text-sm font-semibold text-foreground">연동 계좌 보기</span>
          <span className="text-xs text-muted-foreground mr-1">{accounts.length}개</span>
          <ChevronRight className={`w-4 h-4 text-muted-foreground transition-transform ${showAccounts ? 'rotate-90' : ''}`} />
        </button>

        {showAccounts && (
          accounts.length === 0 ? (
            <div className="px-5 py-6 text-center border-t border-slate-100">
              <p className="text-sm text-muted-foreground">연동된 계좌가 없습니다</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 border-t border-slate-100">
              {accounts.map((acc) => (
                <div key={acc.id} className="flex items-center gap-3 px-5 py-3.5">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-foreground truncate">{acc.bankName}</p>
                      {acc.main && (
                        <span className="flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-600 border border-amber-200">
                          <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-500" />
                          주거래
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">{acc.accountTypeName}</p>
                  </div>
                  {!acc.main && (
                    <button
                      onClick={() => handleSetMain(acc.id)}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-muted-foreground border border-slate-200 hover:border-primary hover:text-primary transition-colors"
                    >
                      <Star className="w-3 h-3" />
                      주거래 설정
                    </button>
                  )}
                </div>
              ))}
            </div>
          )
        )}
      </div>

      {/* 설정 메뉴 */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-5 py-4 text-left hover:bg-slate-50 transition-colors"
        >
          <div className="w-8 h-8 rounded-xl bg-red-50 flex items-center justify-center">
            <LogOut className="w-4 h-4 text-red-500" />
          </div>
          <span className="flex-1 text-sm font-semibold text-foreground">로그아웃</span>
          <ChevronRight className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>
    </PageContainer>
  );
}
