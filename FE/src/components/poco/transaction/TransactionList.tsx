import { ArrowDownLeft, ArrowUpRight } from "lucide-react";

export interface TransactionType {
  name: string;
  amount: number;
  date: string;
  category: string;
  type: "in" | "out";
  confirmed: boolean;
}

interface TransactionListProps {
  transactions: TransactionType[];
}

export default function TransactionList({ transactions }: TransactionListProps) {
  return (
    <div className="space-y-3">
      {transactions.map((tx, i) => (
        <div key={i} className="flex items-center justify-between p-4 bg-card border border-border rounded-2xl transition-colors hover:border-primary/50">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 flex-shrink-0 rounded-full flex items-center justify-center ${tx.type === 'in' ? 'bg-primary/20' : 'bg-secondary'}`}>
              {tx.type === 'in' ? <ArrowDownLeft className="w-5 h-5 text-primary" /> : <ArrowUpRight className="w-5 h-5 text-muted-foreground" />}
            </div>
            <div>
              <p className="font-medium text-foreground">{tx.name}</p>
              <p className="text-xs text-muted-foreground">{tx.date}</p>
            </div>
          </div>
          <p className={`font-semibold ${tx.type === 'in' ? 'text-primary' : 'text-foreground'}`}>
            {tx.type === 'in' ? '+' : ''}{tx.amount.toLocaleString()}원
          </p>
        </div>
      ))}
    </div>
  );
}
