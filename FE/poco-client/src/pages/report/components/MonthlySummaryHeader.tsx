interface MonthlySummaryHeaderProps {
  userName?: string;
  month: number;
  totalSpent: number;
}

export default function MonthlySummaryHeader({ userName, month, totalSpent }: MonthlySummaryHeaderProps) {
  const displayName = userName || "회원";

  return (
    <div className="pt-6 pb-2 px-6 bg-background">
      <p className="text-[15px] text-muted-foreground font-medium leading-snug">
        {displayName}님, {month}월 소비를 살펴봤어요.
      </p>
      <p className="mt-3 text-[28px] font-black text-foreground leading-tight tracking-tight">
        총 <span className="text-primary">{totalSpent.toLocaleString()}원</span> 썼어요.
      </p>
    </div>
  );
}
