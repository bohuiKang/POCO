import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
} from 'recharts';

interface CandleData {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
}

interface CandleChartProps {
  data: CandleData[];
}

export function CandleChart({ data }: CandleChartProps) {
  // Use the first and last point to determine trend color
  const isUp = data.length > 1 && data[data.length - 1].close >= data[0].close;
  const strokeColor = isUp ? '#ef4444' : '#3b82f6';
  const fillColor = isUp ? 'url(#colorUp)' : 'url(#colorDown)';

  return (
    <div className="w-full h-[280px] mt-4">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="colorUp" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ef4444" stopOpacity={0.15}/>
              <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
            </linearGradient>
            <linearGradient id="colorDown" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15}/>
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis 
            dataKey="time" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fontSize: 9, fill: '#94a3b8', fontWeight: 600 }}
            minTickGap={40}
            dy={10}
          />
          <YAxis 
            hide
            domain={['auto', 'auto']}
          />
          <Tooltip 
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                const d = payload[0].payload;
                return (
                  <div className="bg-white/95 backdrop-blur-md px-3 py-2 rounded-xl border border-muted shadow-xl">
                    <p className="text-[10px] font-black text-muted-foreground mb-1">{d.time}</p>
                    <p className="text-sm font-black text-foreground">
                      {d.close.toLocaleString()}원
                    </p>
                  </div>
                );
              }
              return null;
            }}
          />
          <Area 
            type="monotone" 
            dataKey="close" 
            stroke={strokeColor} 
            strokeWidth={3}
            fillOpacity={1} 
            fill={fillColor}
            animationDuration={1500}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
