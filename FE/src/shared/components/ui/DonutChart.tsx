

export interface ChartDataItem {
  percentage: number;
  colorVar: string; // e.g. 'var(--toss-blue)'
}

interface DonutChartProps {
  data: ChartDataItem[];
  centerTitle: string;
  centerSubtitle: string;
}

export const DonutChart = ({ data, centerTitle, centerSubtitle }: DonutChartProps) => {
  return (
    <div className="relative w-40 h-40">
      <svg className="w-full h-full transform -rotate-90">
        <circle cx="80" cy="80" r="60" fill="none" stroke="var(--toss-gray-100)" strokeWidth="20" />
        {data.map((item, i) => {
          const prevTotal = data.slice(0, i).reduce((sum, curr) => sum + curr.percentage, 0);
          return (
            <circle 
              key={i}
              cx="80" cy="80" r="60" fill="none" 
              stroke={item.colorVar} strokeWidth="20"
              strokeDasharray={`${item.percentage * 3.77} ${100 * 3.77}`}
              strokeDashoffset={i === 0 ? 0 : `${-prevTotal * 3.77}`}
            />
          );
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <p className="text-sm text-[var(--toss-gray-500)]">{centerTitle}</p>
        <p className="text-xl font-bold text-[var(--toss-gray-900)]">{centerSubtitle}</p>
      </div>
    </div>
  );
};
