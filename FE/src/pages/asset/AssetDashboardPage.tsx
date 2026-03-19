import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PATHS } from '@/router/paths';
import { AccountCard } from '@/components/poco/home/AccountCard';
import { BudgetSummaryCard } from '@/components/poco/budget/BudgetSummaryCard';
import { EmptyState } from '@/components/common/EmptyState';
import { useUserStore } from '@/store/useUserStore';
import { useAccountStore } from '@/store/useAccountStore';
import { useReportStore } from '@/store/useReportStore';

export default function AssetDashboardPage() {
  const navigate = useNavigate();
  const { user, isLoading: isUserLoading, fetchUser } = useUserStore();
  const { accounts, isLoading: isAccountsLoading, fetchAccounts } = useAccountStore();
  const { budget, isLoading: isBudgetLoading, fetchReportData } = useReportStore();

  useEffect(() => {
    fetchUser();
    fetchAccounts();
    fetchReportData();
  }, [fetchUser, fetchAccounts, fetchReportData]);

  if (isUserLoading || isAccountsLoading || isBudgetLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-20 text-slate-400 mt-20">
        <div className="animate-spin w-8 h-8 border-4 border-[var(--toss-blue)] border-t-transparent rounded-full mb-4" />
        <p className="font-semibold text-sm">자산 데이터를 불러오는 중입니다...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full gap-6">
      <section className="mt-2 px-1">
        {user ? (
          <h1 className="text-2xl font-bold text-foreground leading-snug">
            {user.name}님의<br />
            자산 요약
          </h1>
        ) : (
          <h1 className="text-2xl font-bold text-foreground leading-snug">
            자산을<br />
            확인해보세요
          </h1>
        )}
      </section>

      <section>
        <h2 className="text-lg font-bold text-foreground mb-3 px-1">내 지갑</h2>
        
        {accounts.length > 0 ? (
          accounts.map((account, index) => (
            <div key={account.id} className={index > 0 ? "mt-3" : ""}>
              <AccountCard 
                bankName={account.bankName}
                accountName={account.accountName}
                accountNumberMasked={account.accountNumberMasked}
                balance={account.balance}
                isPrimary={account.isPrimary}
                actionLabel={index === 0 ? "송금" : "채우기"}
                onClick={() => navigate(`${PATHS.TRANSACTION}/${account.id}`)}
                onActionClick={() => console.log(`${index === 0 ? '송금' : '채우기'} 흐름 진입`)}
              />
            </div>
          ))
        ) : (
          <EmptyState 
            title="연결된 계좌가 없어요"
            description="자주 쓰는 주거래 계좌를 연결하고 편리하게 관리하세요."
            actionLabel="계좌 연결하기"
            onActionClick={() => console.log('계좌 연결 플로우')}
            className="border border-dashed border-slate-200 rounded-2xl bg-white"
          />
        )}
      </section>

      <section>
        <h2 className="text-lg font-bold text-foreground mb-3 px-1">이번 달 지출 요약</h2>
        {budget ? (
          <BudgetSummaryCard 
            totalBudget={budget.totalBudget}
            spentAmount={budget.spentAmount}
            remainingAmount={budget.remainingAmount}
            status={budget.status}
          />
        ) : (
          <div className="w-full p-6 text-center text-slate-400 bg-white shadow-sm border border-slate-100 rounded-2xl">
            예산 정보가 없습니다
          </div>
        )}
      </section>

      <div className="h-6" />
    </div>
  );
}
