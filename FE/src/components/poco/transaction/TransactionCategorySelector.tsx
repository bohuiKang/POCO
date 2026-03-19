import { ChevronRight } from "lucide-react";
import BottomCTA from "@/components/common/BottomCTA";
import SectionTitle from "@/components/common/SectionTitle";
import type { TransactionType } from "./TransactionList";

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
        {outTransactions.map((tx, i) => (
          <div 
            key={i} 
            className={`flex items-center justify-between p-4 rounded-2xl transition-colors cursor-pointer hover:opacity-90 active:scale-[0.99] ${
              !tx.confirmed ? 'bg-yellow-500/10 border border-yellow-500/30' : 'bg-card border border-border'
            }`}
          >
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <p className="font-medium text-foreground leading-none">{tx.name}</p>
                {!tx.confirmed && <span className="text-[10px] font-bold text-yellow-600 bg-yellow-500/20 px-1.5 py-0.5 rounded-md">확인 필요</span>}
              </div>
              <p className="text-sm text-muted-foreground mt-1.5">{tx.amount.toLocaleString()}원</p>
            </div>
            
            <button className="flex items-center gap-1 px-3 py-1.5 bg-secondary hover:bg-secondary/80 rounded-full transition-colors">
              <span className="text-sm font-medium text-foreground">{tx.category}</span>
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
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
