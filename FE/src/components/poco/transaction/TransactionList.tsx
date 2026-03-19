import { ArrowDownLeft, ArrowUpRight, ArrowRightLeft } from "lucide-react";
import type { TransactionType } from "@/services/transactionService";

interface TransactionListProps {
  transactions: TransactionType[];
}

export default function TransactionList({ transactions }: TransactionListProps) {
  return (
    <div className="space-y-4 pb-10">
      {transactions.map((tx) => {
        const isIncome = tx.amount > 0;
        const isTransfer = tx.type === "TRANSFER";
        
        return (
          <div key={tx.id} className="flex items-center justify-between group">
            <div className="flex items-center gap-4">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                isTransfer ? 'bg-blue-500/10' : (isIncome ? 'bg-primary/10' : 'bg-secondary/80')
              }`}>
                {isTransfer ? (
                  <ArrowRightLeft className={`w-5 h-5 ${isIncome ? 'text-primary' : 'text-blue-500'}`} />
                ) : (
                  isIncome ? (
                    <ArrowDownLeft className="w-5 h-5 text-primary" />
                  ) : (
                    <ArrowUpRight className="w-5 h-5 text-muted-foreground" />
                  )
                )}
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold text-foreground">{tx.name}</span>
                <span className="text-[10px] text-muted-foreground">{tx.date}</span>
              </div>
            </div>
            
            <div className="text-right">
              <p className={`text-sm font-bold ${isIncome ? 'text-primary' : 'text-foreground'}`}>
                {isIncome ? '+' : ''}{tx.amount.toLocaleString()}원
              </p>
              <p className="text-[10px] text-muted-foreground">
                잔액 {tx.balanceAfter.toLocaleString()}원
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
