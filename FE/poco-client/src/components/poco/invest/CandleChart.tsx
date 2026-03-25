import { useState, useRef, useEffect, useMemo, useCallback } from 'react';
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

const ITEM_WIDTH = 56; // 캔들 영역 너비 증가
const BUFFER = 10;     // 상하좌우 여유분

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
            <line x1={centerX} y1={yHigh} x2={centerX} y2={bodyTop} stroke={color} strokeWidth={1.5} />
            <line x1={centerX} y1={bodyBottom} x2={centerX} y2={yLow} stroke={color} strokeWidth={1.5} />
            {/* 자우 여백을 줄여 캔들 몸통을 더 굵게 표현 */}
            <rect x={x + 4} y={bodyTop} width={width - 8} height={bodyHeight} fill={color} rx={1.5} />
        </g>
    );
};

export function CandleChart({ data }: CandleChartProps) {
    const scrollRef = useRef<HTMLDivElement>(null);
    const [containerWidth, setContainerWidth] = useState(0);
    const [scrollLeft, setScrollLeft] = useState(0);

    // 컨테이너 크기 관찰
    useEffect(() => {
        if (!scrollRef.current) return;
        const resizeObserver = new ResizeObserver((entries) => {
            for (let entry of entries) {
                setContainerWidth(entry.contentRect.width);
                // 초기 로드 시 또는 데이터 추가 시 오른쪽 끝으로 스크롤
                if (scrollRef.current) {
                    scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
                }
            }
        });
        resizeObserver.observe(scrollRef.current);
        return () => resizeObserver.disconnect();
    }, []);

    // 스크롤 핸들러
    const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
        setScrollLeft(e.currentTarget.scrollLeft);
    }, []);

    // 가상 스크롤 계산
    const { visibleData, startIndex, totalWidth } = useMemo(() => {
        const total = data.length * ITEM_WIDTH;
        if (containerWidth === 0) return { visibleData: data.slice(-20), startIndex: Math.max(0, data.length - 20), totalWidth: total };

        const startIdx = Math.max(0, Math.floor(scrollLeft / ITEM_WIDTH) - BUFFER);
        const visibleCount = Math.ceil(containerWidth / ITEM_WIDTH);
        const endIdx = Math.min(data.length, startIdx + visibleCount + BUFFER * 2);

        return {
            visibleData: data.slice(startIdx, endIdx),
            startIndex: startIdx,
            totalWidth: total
        };
    }, [data, scrollLeft, containerWidth]);

    // 데이터가 바뀔 때(실시간 업데이트 등) 오른쪽 끝 유지 여부 결정
    useEffect(() => {
        if (!scrollRef.current) return;
        const isAtEnd = scrollRef.current.scrollLeft + scrollRef.current.clientWidth >= scrollRef.current.scrollWidth - 100;
        if (isAtEnd) {
            scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
        }
    }, [data.length]);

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
        <div className="w-full mt-4 flex flex-col">
            <div 
                ref={scrollRef}
                onScroll={handleScroll}
                className="w-full h-[280px] overflow-x-auto relative scrollbar-hide select-none"
                style={{ WebkitOverflowScrolling: 'touch' }}
            >
                {/* 전체 길이를 확보하는 유령 엘리먼트 */}
                <div style={{ width: totalWidth, height: '100%', position: 'relative' }}>
                    {/* 실제 차트 영역: 보이는 부분만 렌더링하도록 startIndex만큼 밀어서 배치 */}
                    <div 
                        style={{ 
                            position: 'absolute', 
                            left: startIndex * ITEM_WIDTH, 
                            width: visibleData.length * ITEM_WIDTH,
                            height: '100%'
                        }}
                    >
                        <ResponsiveContainer width="100%" height="100%">
                            <ComposedChart data={visibleData} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
                                <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#f1f5f9" />
                                <XAxis
                                    dataKey="time"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 9, fill: '#94a3b8', fontWeight: 600 }}
                                    interval={Math.ceil(visibleData.length / 5)}
                                    dy={10}
                                />
                                <YAxis hide domain={[domainMin, domainMax]} />
                                <Tooltip
                                    content={({ active, payload }) => {
                                        if (active && payload && payload.length) {
                                            const d = payload[0].payload as CandlePoint;
                                            const isUp = d.close >= d.open;
                                            return (
                                                <div className="bg-white/95 backdrop-blur-md px-3 py-2 rounded-xl border border-muted shadow-xl space-y-1 z-50">
                                                    <p className="text-[10px] font-black text-muted-foreground">{d.time}</p>
                                                    <div className="text-[11px] font-bold space-y-0.5">
                                                        <p className={isUp ? 'text-red-500' : 'text-blue-500'}>
                                                            종가 {d.close.toLocaleString()}원
                                                        </p>
                                                        <p className="text-gray-400">시가 {d.open.toLocaleString()}</p>
                                                        <p className="text-red-300">고가 {d.high.toLocaleString()}</p>
                                                        <p className="text-blue-300">저가 {d.low.toLocaleString()}</p>
                                                    </div>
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
                                <Line type="monotone" dataKey="MA5" stroke="#fb923c" strokeWidth={1.5} dot={false} strokeDasharray="4 2" connectNulls isAnimationActive={false} />
                                <Line type="monotone" dataKey="MA20" stroke="#a78bfa" strokeWidth={1.5} dot={false} strokeDasharray="4 2" connectNulls isAnimationActive={false} />
                                <Line type="monotone" dataKey="MA60" stroke="#34d399" strokeWidth={1.5} dot={false} strokeDasharray="4 2" connectNulls isAnimationActive={false} />
                            </ComposedChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            <div className="flex flex-wrap gap-x-4 gap-y-2 justify-center mt-6">
                {[
                    { label: '상승', color: '#ef4444', type: 'rect' },
                    { label: '하락', color: '#3b82f6', type: 'rect' },
                    { label: 'MA5', color: '#fb923c', type: 'line' },
                    { label: 'MA20', color: '#a78bfa', type: 'line' },
                    { label: 'MA60', color: '#34d399', type: 'line' },
                ].map(({ label, color, type }) => (
                    <div key={label} className="flex items-center gap-1.5">
                        {type === 'rect'
                            ? <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: color }} />
                            : <div className="w-4 h-0.5 rounded" style={{ backgroundColor: color }} />
                        }
                        <span className="text-[10px] font-bold text-slate-500">{label}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}