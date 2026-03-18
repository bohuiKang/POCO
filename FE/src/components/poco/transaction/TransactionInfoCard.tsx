import { Button } from "@/components/ui/button";

interface TransactionInfoCardProps {
  accountName: string;
  balance: number;
  onViewTabs: () => void;
  onModifyCategory: () => void;
}

export default function TransactionInfoCard({
  accountName,
  balance,
  onViewTabs,
  onModifyCategory,
}: TransactionInfoCardProps) {
  return (
    <div className="bg-card border border-border rounded-3xl p-6 mb-6 shadow-sm">
      <p className="text-sm text-muted-foreground mb-1">{accountName}</p>
      <p className="text-2xl font-bold text-foreground mb-4">
        {balance.toLocaleString()}원
      </p>
      <div className="flex gap-3">
        <Button onClick={onViewTabs} variant="secondary" className="flex-1 rounded-xl">
          거래내역 보기
        </Button>
        <Button onClick={onModifyCategory} className="flex-1 rounded-xl">
          분류 수정
        </Button>
      </div>
    </div>
  );
}
