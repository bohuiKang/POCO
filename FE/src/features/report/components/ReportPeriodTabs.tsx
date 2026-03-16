interface ReportPeriodTabsProps {
  period: 'weekly' | 'monthly';
  onPeriodChange: (period: 'weekly' | 'monthly') => void;
}

export const ReportPeriodTabs = ({ period, onPeriodChange }: ReportPeriodTabsProps) => {
  return (
    <div className="flex bg-[var(--toss-gray-100)] rounded-xl p-1 mb-6">
      <button
        onClick={() => onPeriodChange('weekly')}
        className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-colors ${
          period === 'weekly' 
            ? 'bg-white text-[var(--toss-gray-900)] shadow-sm' 
            : 'text-[var(--toss-gray-500)]'
        }`}
      >
        주간
      </button>
      <button
        onClick={() => onPeriodChange('monthly')}
        className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-colors ${
          period === 'monthly' 
            ? 'bg-white text-[var(--toss-gray-900)] shadow-sm' 
            : 'text-[var(--toss-gray-500)]'
        }`}
      >
        월간
      </button>
    </div>
  );
};
