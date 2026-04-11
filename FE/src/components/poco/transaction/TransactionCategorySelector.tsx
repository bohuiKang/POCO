import { ChevronRight } from "lucide-react";
import BottomCTA from "@/components/common/BottomCTA";
import SectionTitle from "@/components/common/SectionTitle";
import type { TransactionType } from "@/services/transactionService";
import { useTransactionStore } from "@/store/useTransactionStore";

interface TransactionCategorySelectorProps {
  transactions: TransactionType[];
  onComplete: () => void;
}

export default function TransactionCategorySelector({ transactions, onComplete }: TransactionCategorySelectorProps) {
  const outTransactions = transactions.filter(t => t.type === 'out');

  return (
    <div className="flex flex-col h-full pt-10">
      <SectionTitle 
        title="거래 분류 보정" 
        subtitle="자동 분류가 맞는지 확인해주세요" 
      />

      <div className="space-y-3 mb-auto">
        {outTransactions.map((tx) => (
          <div 
            key={tx.id} 
            className={`flex items-center justify-between p-4 rounded-2xl transition-colors cursor-pointer hover:opacity-90 active:scale-[0.99] ${
              !tx.confirmed ? 'bg-yellow-50 border border-yellow-200 shadow-sm' : 'bg-card border border-border'
            }`}
            onClick={() => {
              if (!tx.confirmed) {
                // 임시로 식비로 분류 (이후 1차 MVP용 Action Sheet 등 팝업 도입 필요시 수정)
                // 지금은 터치 시 즉각 식비로 확정된다고 가정하거나 window.prompt 활용
                const cat = window.prompt(`${tx.name}의 지출 카테고리를 입력하세요 (예: 식비, 생활비, 여가)`);
                if (cat) {
                  useTransactionStore.getState().confirmTransaction(tx.id, cat);
                }
              }
            }}
          >
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <p className="font-medium text-foreground leading-none">{tx.name}</p>
                {!tx.confirmed && <span className="text-[10px] font-bold text-yellow-600 bg-yellow-100 px-2 py-0.5 rounded-md">확인 필요</span>}
              </div>
              <p className="text-sm text-muted-foreground mt-1.5">{Math.abs(tx.amount).toLocaleString()}원</p>
            </div>
            
            <button className={`flex items-center gap-1 px-3 py-1.5 rounded-full transition-colors ${tx.confirmed ? 'bg-secondary' : 'bg-yellow-500 text-white'}`}>
              <span className={`text-sm font-medium ${tx.confirmed ? 'text-foreground' : 'text-white'}`}>{tx.category}</span>
              <ChevronRight className={`w-4 h-4 ${tx.confirmed ? 'text-muted-foreground' : 'text-yellow-100'}`} />
            </button>
          </div>
        ))}
      </div>

      <BottomCTA onClick={onComplete}>
        분류 완료
      </BottomCTA>
    </div>
  );
}
