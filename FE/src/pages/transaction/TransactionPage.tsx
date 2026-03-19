import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { PATHS } from "@/router/paths";
import { Filter, AlertCircle } from "lucide-react";
import BottomCTA from "@/components/common/BottomCTA";
import { useAccountStore } from "@/store/useAccountStore";
import { useTransactionStore } from "@/store/useTransactionStore";

import TransactionInfoCard from "@/components/poco/transaction/TransactionInfoCard";
import TransactionList from "@/components/poco/transaction/TransactionList";
import TransactionTabNav from "@/components/poco/transaction/TransactionTabNav";
import TransactionCategorySelector from "@/components/poco/transaction/TransactionCategorySelector";

type TransactionView = "detail" | "tabs" | "category";

export default function TransactionPage() {
  const navigate = useNavigate();
  const { accounts, fetchAccounts } = useAccountStore();
  const { transactions, fetchData: fetchTransactions, isLoading: isTxLoading } = useTransactionStore();
  
  const [view, setView] = useState<TransactionView>("detail");
  const [activeTab, setActiveTab] = useState<"card" | "spend">("card");

  useEffect(() => {
    fetchAccounts();
  }, [fetchAccounts]);

  const primaryAccount = accounts.find(a => a.isPrimary) || accounts[0];

  useEffect(() => {
    if (primaryAccount) {
      fetchTransactions(primaryAccount.id);
    }
  }, [primaryAccount, fetchTransactions]);

  if (isTxLoading || !primaryAccount) {
    return <div className="flex min-h-[50vh] items-center justify-center text-primary">거래 내역을 불러오는 중...</div>;
  }

  const unconfirmedTxs = transactions.filter(t => !t.confirmed);

  const renderView = () => {
    switch (view) {
      case "detail":
        return (
          <div className="flex flex-col h-full pt-10">
            <TransactionInfoCard 
              accountName={`${primaryAccount.bankName} ${primaryAccount.accountName}`} 
              balance={primaryAccount.balance} 
              onViewTabs={() => setView("tabs")} 
              onModifyCategory={() => setView("category")} 
            />

            <div className="flex items-center justify-between mb-4 mt-2">
              <h2 className="text-lg font-bold text-foreground">거래 내역</h2>
              <button className="flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                <Filter className="w-4 h-4" /> 3월
              </button>
            </div>

            {unconfirmedTxs.length > 0 && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4 mb-4 flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-yellow-100 flex items-center justify-center">
                    <AlertCircle className="w-5 h-5 text-yellow-600" />
                  </div>
                  <div>
                    <p className="font-bold text-foreground text-sm leading-tight">분류가 필요한 내역이 있어요</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">{unconfirmedTxs.length}건의 지출 내역을 확인해주세요</p>
                  </div>
                </div>
                <button 
                  onClick={() => setView("category")} 
                  className="bg-yellow-500 hover:bg-yellow-600 transition-colors text-white text-xs font-bold px-3.5 py-2 rounded-[12px] shrink-0 shadow-sm"
                >
                  분류하기
                </button>
              </div>
            )}

            <div className="mb-auto">
              <TransactionList transactions={transactions} />
            </div>

            <BottomCTA variant="outline" onClick={() => navigate(PATHS.HOME)}>
              홈으로
            </BottomCTA>
          </div>
        );

      case "tabs":
        return (
          <div className="flex flex-col h-full pt-10">
            <TransactionTabNav activeTab={activeTab} onTabChange={setActiveTab} />
            
            {/* 탭 뷰 전용 Transaction 변형 리스트 (간소화) */}
            <div className="space-y-3 mb-auto mt-4">
              {transactions.filter(t => t.type === "out").map((tx) => (
                <div key={tx.id} className={`flex items-center justify-between p-4 rounded-2xl ${tx.confirmed ? 'bg-card border border-border' : 'bg-red-50 border border-red-100'}`}>
                  <div>
                    <p className="font-medium text-foreground">{tx.name}</p>
                    <span className="inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-secondary text-muted-foreground">{tx.category}</span>
                  </div>
                  <p className="font-semibold text-foreground">{Math.abs(tx.amount).toLocaleString()}원</p>
                </div>
              ))}
            </div>

            <BottomCTA variant="outline" onClick={() => setView("detail")}>
              상세 보기로
            </BottomCTA>
          </div>
        );

      case "category":
        return (
          <TransactionCategorySelector 
            transactions={transactions} 
            onComplete={() => setView("detail")} 
          />
        );
    }
  };

  return (
    <div className="flex flex-col h-full w-full">
      {renderView()}
    </div>
  );
}
