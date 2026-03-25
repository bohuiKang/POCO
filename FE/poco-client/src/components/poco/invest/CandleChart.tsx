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
    viewMode: 'LIVE' | 'ALL';
}

const ITEM_WIDTH = 32; // 실시간 모드 고정 너비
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

    // 압축 모드일 때는 width가 작아지므로, 몸통 두께를 비례하게 조절 (최대 24px)
    const bodyWidth = Math.min(width * 0.8, 24);

    return (
        <g>
            <line x1={centerX} y1={yHigh} x2={centerX} y2={bodyTop} stroke={color} strokeWidth={Math.min(width * 0.1, 1.5)} />
            <line x1={centerX} y1={bodyBottom} x2={centerX} y2={yLow} stroke={color} strokeWidth={Math.min(width * 0.1, 1.5)} />
            <rect x={centerX - bodyWidth / 2} y={bodyTop} width={bodyWidth} height={bodyHeight} fill={color} rx={1} />
        </g>
    );
};

export function CandleChart({ data, viewMode }: CandleChartProps) {
    const scrollRef = useRef<HTMLDivElement>(null);
    const [containerWidth, setContainerWidth] = useState(0);
    const [scrollLeft, setScrollLeft] = useState(0);

    const isLive = viewMode === 'LIVE';

    // 컨테이너 크기 관찰
    useEffect(() => {
        if (!scrollRef.current) return;
        const resizeObserver = new ResizeObserver((entries) => {
            for (let entry of entries) {
                setContainerWidth(entry.contentRect.width);
                if (isLive && scrollRef.current) {
                    scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
                }
            }
        });
        resizeObserver.observe(scrollRef.current);
        return () => resizeObserver.disconnect();
    }, [isLive]);

    // 스크롤 핸들러
    const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
        if (!isLive) return;
        setScrollLeft(e.currentTarget.scrollLeft);
    }, [isLive]);

    // 가상 스크롤 및 전체 너비 계산 (실시간 모드에서만 사용)
    const { visibleData, startIndex, totalWidth } = useMemo(() => {
        const total = data.length * ITEM_WIDTH;
        if (!isLive) return { visibleData: data, startIndex: 0, totalWidth: 0 };

        if (containerWidth === 0) return { visibleData: data.slice(-20), startIndex: Math.max(0, data.length - 20), totalWidth: total };

        const startIdx = Math.max(0, Math.floor(scrollLeft / ITEM_WIDTH) - BUFFER);
        const visibleCount = Math.ceil(containerWidth / ITEM_WIDTH);
        const endIdx = Math.min(data.length, startIdx + visibleCount + BUFFER * 2);

        return {
            visibleData: data.slice(startIdx, endIdx),
            startIndex: startIdx,
            totalWidth: total
        };
    }, [data, scrollLeft, containerWidth, isLive]);

    // 데이터가 바뀔 때(실시간 업데이트 등) 오른쪽 끝 유지 여부 결정
    useEffect(() => {
        if (!isLive || !scrollRef.current) return;
        const isAtEnd = scrollRef.current.scrollLeft + scrollRef.current.clientWidth >= scrollRef.current.scrollWidth - 100;
        if (isAtEnd) {
            scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
        }
    }, [data.length, isLive]);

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
                className={`w-full h-[280px] relative scrollbar-hide select-none ${isLive ? 'overflow-x-auto' : 'overflow-visible'}`}
                style={{ WebkitOverflowScrolling: 'touch' }}
            >
                {/* 실시간 모드는 전체 길이를 확보, 압축 모드는 부모 너비(100%) 사용 */}
                <div style={{ width: isLive ? totalWidth : '100%', height: '100%', position: 'relative' }}>
                    {/* 실제 차트 영역 */}
                    <div
                        style={{
                            position: 'absolute',
                            left: isLive ? startIndex * ITEM_WIDTH : 0,
                            width: isLive ? visibleData.length * ITEM_WIDTH : '100%',
                            height: '100%'
                        }}
                    >
                        <ResponsiveContainer width="100%" height="100%">
                            <ComposedChart
                                data={isLive ? visibleData : data}
                                margin={{ top: 8, right: 10, left: 10, bottom: 0 }}
                                barGap={0}
                                barCategoryGap={isLive ? 4 : 1} // 압축 모드에서 본체 간격을 최소화
                            >
                                <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#f1f5f9" />
                                <XAxis
                                    dataKey="time"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 9, fill: '#94a3b8', fontWeight: 600 }}
                                    interval={isLive ? Math.ceil(visibleData.length / 5) : Math.ceil(data.length / 6)}
                                    dy={8}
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
                                {/* 전체 모드에서 데이터가 너무 많으면(80개 초과) 캔들 대신 선으로 표시하여 가독성 확보 */}
                                {!isLive && data.length > 80 ? (
                                    <Line
                                        type="monotone"
                                        dataKey="close"
                                        stroke="var(--color-candle-up)"
                                        strokeWidth={2}
                                        dot={false}
                                        isAnimationActive={false}
                                    />
                                ) : (
                                    <Bar
                                        dataKey="close"
                                        shape={(props: any) => <CandleBar {...props} minVal={domainMin} maxVal={domainMax} />}
                                        isAnimationActive={false}
                                    />
                                )}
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