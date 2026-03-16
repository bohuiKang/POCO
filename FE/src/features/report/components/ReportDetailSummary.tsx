export const ReportDetailSummary = ({ totalPercentage }: { totalPercentage: number }) => {
  return (
    <div className="bg-white border border-[var(--toss-gray-200)] rounded-3xl p-6 mb-4">
      <div className="flex justify-center mb-4">
        <div className="relative w-32 h-32">
          <svg className="w-full h-full transform -rotate-90">
            <circle cx="64" cy="64" r="50" fill="none" stroke="var(--toss-gray-100)" strokeWidth="14" />
            <circle 
              cx="64" cy="64" r="50" fill="none" 
              stroke="var(--toss-blue)" strokeWidth="14"
              strokeDasharray={`${totalPercentage * 3.14} ${100 * 3.14}`}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <p className="text-2xl font-bold text-[var(--toss-gray-900)]">{totalPercentage}%</p>
          </div>
        </div>
      </div>
      <p className="text-center text-[var(--toss-gray-600)]">
        예산의 <span className="font-bold text-[var(--toss-blue)]">{totalPercentage}%</span>를 사용했어요
      </p>
    </div>
  );
};
