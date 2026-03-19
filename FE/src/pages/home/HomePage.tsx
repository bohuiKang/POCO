import { useEffect } from "react";
import { useAccountStore } from "@/store/useAccountStore";

import MainAccountSection from "./components/MainAccountSection";
import CategoryAccountSection from "./components/CategoryAccountSection";
import QuickActionSection from "./components/QuickActionSection";

export default function HomePage() {
  const { accounts, budgets, isLoading, isBudgetLoading, fetchAccounts, fetchBudgets } = useAccountStore();

  useEffect(() => {
    fetchAccounts();
    fetchBudgets();
  }, [fetchAccounts, fetchBudgets]);

  const primaryAccount = accounts.find((acc) => acc.isPrimary) || accounts[0];

  return (
    <div className="flex flex-col h-full gap-6">
      {isLoading ? (
        <div className="h-40 flex items-center justify-center text-primary animate-pulse">
          계좌 정보를 불러오는 중...
        </div>
      ) : (
        <MainAccountSection account={primaryAccount} />
      )}

      {isBudgetLoading ? (
        <div className="h-40 flex items-center justify-center text-primary animate-pulse">
          예산 정보를 불러오는 중...
        </div>
      ) : (
        <CategoryAccountSection budgets={budgets} />
      )}

      <QuickActionSection />
    </div>
  );
}
