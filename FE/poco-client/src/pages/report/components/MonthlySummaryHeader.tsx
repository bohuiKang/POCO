interface MonthlySummaryHeaderProps {
  month: number;
  totalSpent: number;
}

export default function MonthlySummaryHeader({ month, totalSpent }: MonthlySummaryHeaderProps) {
  return (
    <div className="pt-8 pb-4 px-6 flex flex-col gap-2 shrink-0 bg-background z-10">
      <h1 className="text-2xl font-black text-foreground">
        {month}월 소비 브리핑
      </h1>
      <p className="text-muted-foreground text-sm font-medium">
        이번 달 지출 누적 총액{" "}
        <span className="text-foreground font-bold">{totalSpent.toLocaleString()}원</span>
      </p>
    </div>
  );
}
