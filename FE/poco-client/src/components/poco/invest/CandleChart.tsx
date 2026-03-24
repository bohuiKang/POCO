import {
    ComposedChart,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Line,
    Bar,
} from 'recharts';
import type { CandlePoint } from '@/types/invest';

interface CandleChartProps {
    data: CandlePoint[];
}

const CandleBar = (props: any) => {
    const { x, width, payload, minVal, maxVal } = props;
    if (!payload) return null;

    const { open, close, high, low } = payload;
    const isUp = close >= open;
    const color = isUp ? 'var(--color-candle-up)' : 'var(--color-candle-down)';

    const chartTop = props.background?.y ?? props.y ?? 0;
    const chartHeight = props.background?.height ?? props.height ?? 200;
    if (!chartHeight || chartHeight <= 0) return null;

    const range = (maxVal - minVal) || 1;
    const toY = (val: number) =>
        chartTop + chartHeight - ((val - minVal) / range) * chartHeight;

    const yHigh = toY(high);
    const yLow = toY(low);
    const yOpen = toY(open);
    const yClose = toY(close);

    const bodyTop = Math.min(yOpen, yClose);
    const bodyBottom = Math.max(yOpen, yClose);
    const bodyHeight = Math.max(bodyBottom - bodyTop, 1);
    const centerX = x + width / 2;

    return (
        <g>
            <line x1={centerX} y1={yHigh} x2={centerX} y2={bodyTop} stroke={color} strokeWidth={1.2} />
            <line x1={centerX} y1={bodyBottom} x2={centerX} y2={yLow} stroke={color} strokeWidth={1.2} />
            <rect x={x + 2} y={bodyTop} width={width - 4} height={bodyHeight} fill={color} rx={1} />
        </g>
    );
};

export function CandleChart({ data }: CandleChartProps) {
    if (!data || data.length === 0) {
        return (
            <div className="w-full h-[280px] mt-4 flex items-center justify-center">
                <p className="text-sm text-muted-foreground font-bold">데이터 로딩 중...</p>
            </div>
        );
    }

    const highs = data.map(d => d.high);
    const lows = data.map(d => d.low);
    const maxVal = Math.max(...highs);
    const minVal = Math.min(...lows);
    const padding = (maxVal - minVal) * 0.1 || 100;

    const domainMin = minVal - padding;
    const domainMax = maxVal + padding;

    return (
        <div className="w-full mt-4">
            <div className="w-full h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={data} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                        <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#f1f5f9" />
                        <XAxis
                            dataKey="time"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fontSize: 9, fill: '#94a3b8', fontWeight: 600 }}
                            minTickGap={40}
                            dy={10}
                        />
                        <YAxis hide domain={[domainMin, domainMax]} />
                        <Tooltip
                            content={({ active, payload }) => {
                                if (active && payload && payload.length) {
                                    const d = payload[0].payload as CandlePoint;
                                    const isUp = d.close >= d.open;
                                    return (
                                        <div className="bg-white/95 backdrop-blur-md px-3 py-2 rounded-xl border border-muted shadow-xl space-y-1">
                                            <p className="text-[10px] font-black text-muted-foreground">{d.time}</p>
                                            <div className="text-[11px] font-bold space-y-0.5">
                                                <p className={isUp ? 'text-red-500' : 'text-blue-500'}>
                                                    종가 {d.close.toLocaleString()}원
                                                </p>
                                                <p className="text-gray-400">시가 {d.open.toLocaleString()}</p>
                                                <p className="text-red-300">고가 {d.high.toLocaleString()}</p>
                                                <p className="text-blue-300">저가 {d.low.toLocaleString()}</p>
                                            </div>
                                            {d.MA5 && <p className="text-[10px] font-bold text-orange-400">MA5 {Number(d.MA5).toLocaleString()}</p>}
                                            {d.MA20 && <p className="text-[10px] font-bold text-purple-400">MA20 {Number(d.MA20).toLocaleString()}</p>}
                                            {d.MA60 && <p className="text-[10px] font-bold text-green-400">MA60 {Number(d.MA60).toLocaleString()}</p>}
                                        </div>
                                    );
                                }
                                return null;
                            }}
                        />
                        <Bar
                            dataKey="close"
                            shape={(props: any) => <CandleBar {...props} minVal={domainMin} maxVal={domainMax} />}
                            isAnimationActive={false}
                        />
                        <Line type="monotone" dataKey="MA5" stroke="#fb923c" strokeWidth={1.5} dot={false} strokeDasharray="4 2" connectNulls />
                        <Line type="monotone" dataKey="MA20" stroke="#a78bfa" strokeWidth={1.5} dot={false} strokeDasharray="4 2" connectNulls />
                        <Line type="monotone" dataKey="MA60" stroke="#34d399" strokeWidth={1.5} dot={false} strokeDasharray="4 2" connectNulls />
                    </ComposedChart>
                </ResponsiveContainer>
            </div>

            <div className="flex gap-4 justify-center mt-2">
                {[
                    { label: '상승', color: '#ef4444', type: 'rect' },
                    { label: '하락', color: '#3b82f6', type: 'rect' },
                    { label: 'MA5', color: '#fb923c', type: 'line' },
                    { label: 'MA20', color: '#a78bfa', type: 'line' },
                    { label: 'MA60', color: '#34d399', type: 'line' },
                ].map(({ label, color, type }) => (
                    <div key={label} className="flex items-center gap-1">
                        {type === 'rect'
                            ? <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: color }} />
                            : <div className="w-4 h-0.5 rounded" style={{ backgroundColor: color }} />
                        }
                        <span className="text-[9px] font-black text-muted-foreground">{label}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}