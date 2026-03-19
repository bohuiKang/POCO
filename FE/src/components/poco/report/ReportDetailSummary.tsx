interface ReportDetailSummaryProps {
  totalPercentage: number;
}

export default function ReportDetailSummary({ totalPercentage }: ReportDetailSummaryProps) {
  // circumference = 2 * PI * r = 2 * 3.14 * 50 = 314
  const circumference = 314;

  return (
    <div className="bg-card border border-border rounded-3xl p-6 mb-6">
      <div className="flex justify-center mb-4">
        <div className="relative w-32 h-32">
          <svg className="w-full h-full transform -rotate-90">
            <circle 
              cx="64" cy="64" r="50" 
              fill="none" 
              className="stroke-secondary" 
              strokeWidth="14" 
            />
            <circle 
              cx="64" cy="64" r="50" 
              fill="none" 
              className="stroke-primary" 
              strokeWidth="14"
              strokeDasharray={`${(totalPercentage / 100) * circumference} ${circumference}`}
              strokeLinecap="round"
              style={{ transition: 'stroke-dasharray 1s ease-out' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
             <p className="text-2xl font-bold text-foreground">{totalPercentage}%</p>
          </div>
        </div>
      </div>
      <p className="text-center text-muted-foreground text-sm">
        예산의 <span className="font-bold text-primary">{totalPercentage}%</span>를 사용했어요
      </p>
    </div>
  );
}
