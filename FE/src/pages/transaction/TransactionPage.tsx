import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { PATHS } from "@/router/paths";
import { Filter } from "lucide-react";
import BottomCTA from "@/components/common/BottomCTA";
import { fetchTransactions } from "@/services/transactionService";

import TransactionInfoCard from "@/components/poco/transaction/TransactionInfoCard";
import TransactionList from "@/components/poco/transaction/TransactionList";
import type { TransactionType } from "@/components/poco/transaction/TransactionList";
import TransactionTabNav from "@/components/poco/transaction/TransactionTabNav";
import TransactionCategorySelector from "@/components/poco/transaction/TransactionCategorySelector";

type TransactionView = "detail" | "tabs" | "category";

export default function TransactionPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  
  const [view, setView] = useState<TransactionView>("detail");
  const [activeTab, setActiveTab] = useState<"card" | "spend">("card");
  const [transactions, setTransactions] = useState<TransactionType[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchTransactions(id).then((data) => {
      setTransactions(data);
      setIsLoading(false);
    });
  }, [id]);

  if (isLoading) {
    return <div className="flex min-h-screen items-center justify-center text-primary">거래 내역을 불러오는 중...</div>;
  }

  const renderView = () => {
    switch (view) {
      case "detail":
        return (
          <div className="flex flex-col h-full pt-10">
            <TransactionInfoCard 
              accountName={`KB국민 110-***-${id?.split('-')[1] || '1234'}`} 
              balance={1250000} 
              onViewTabs={() => setView("tabs")} 
              onModifyCategory={() => setView("category")} 
            />

            <div className="flex items-center justify-between mb-4 mt-2">
              <h2 className="text-lg font-bold text-foreground">거래 내역</h2>
              <button className="flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                <Filter className="w-4 h-4" /> 3월
              </button>
            </div>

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
            <div className="space-y-3 mb-auto">
              {transactions.filter(t => t.type === "out").map((tx, i) => (
                <div key={i} className={`flex items-center justify-between p-4 rounded-2xl ${tx.confirmed ? 'bg-card border border-border' : 'bg-destructive/10'}`}>
                  <div>
                    <p className="font-medium text-foreground">{tx.name}</p>
                    <span className="inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-secondary text-muted-foreground">{tx.category}</span>
                  </div>
                  <p className="font-semibold text-foreground">{tx.amount.toLocaleString()}원</p>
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
    <div className="flex min-h-screen flex-col bg-background px-6 pb-6 max-w-screen-sm mx-auto">
      {renderView()}
    </div>
  );
}
