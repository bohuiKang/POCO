interface ReportPeriodTabsProps {
  period: "weekly" | "monthly";
  onPeriodChange: (period: "weekly" | "monthly") => void;
}

export default function ReportPeriodTabs({ period, onPeriodChange }: ReportPeriodTabsProps) {
  return (
    <div className="flex bg-secondary rounded-xl p-1 mb-6">
      <button
        onClick={() => onPeriodChange("weekly")}
        className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-colors ${
          period === "weekly"
            ? "bg-background text-foreground shadow-sm"
            : "text-muted-foreground"
        }`}
      >
        주간
      </button>
      <button
        onClick={() => onPeriodChange("monthly")}
        className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-colors ${
          period === "monthly"
            ? "bg-background text-foreground shadow-sm"
            : "text-muted-foreground"
        }`}
      >
        월간
      </button>
    </div>
  );
}
