import { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useStockWebSocket } from '@/hooks/useStockWebSocket';
import { fetchStockHistory } from '@/services/investService';
import { CandleChart } from '@/components/poco/invest/CandleChart';
import { OrderSheet } from '@/components/poco/invest/OrderSheet';
import PageContainer from '@/components/common/PageContainer';
import type { CandlePoint } from '@/types/invest';
import type { EtfProduct } from '@/services/investService';
import { ArrowLeft, TrendingUp, Activity, BarChart3 } from 'lucide-react';
import { useInvestStore } from '@/store/useInvestStore';

export default function StockDashboardPage() {
    const { stockCode } = useParams<{ stockCode: string }>();
    const navigate = useNavigate();
    const location = useLocation();
    const locationState = location.state as { etf?: EtfProduct; etfProductId?: number; stockName?: string } | null;
    const etf = locationState?.etf;
    const stateEtfProductId = locationState?.etfProductId ?? 0;
    const stateStockName = locationState?.stockName;

    const [initialHistory, setInitialHistory] = useState<CandlePoint[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [orderMode, setOrderMode] = useState<'BUY' | 'SELL' | null>(null);
    const [viewMode, setViewMode] = useState<'LIVE' | 'ALL'>('LIVE');

    const { chartData, isConnected, rsi, stockName } = useStockWebSocket(stockCode, initialHistory);
    const { holdings } = useInvestStore();

    useEffect(() => {
        if (!stockCode) return;

        const loadHistory = async () => {
            try {
                const data = await fetchStockHistory(stockCode);
                setInitialHistory(data.history);
            } catch (e) {
                console.error('히스토리 로드 실패:', e);
            } finally {
                setIsLoading(false);
            }
        };

        loadHistory();
    }, [stockCode]);

    const currentPrice = chartData.length > 0 ? chartData[chartData.length - 1].close : 0;
    const openPrice = chartData.length > 0 ? chartData[chartData.length - 1].open : 0;
    const isUp = currentPrice >= openPrice;
    const changePrice = currentPrice - openPrice;
    const changeRate = openPrice !== 0 ? (changePrice / openPrice) * 100 : 0;
    const isLive = isConnected && chartData.length > 0;

    const displayName = etf?.productName || stateStockName || stockName || stockCode;

    // etf 객체가 없을 때(보유 ETF에서 진입 시) fallback 생성 - 매수/매도 가능하도록
    const effectiveEtf: EtfProduct | undefined = etf ?? (stockCode
        ? {
            etfProductId: stateEtfProductId,
            ticker: stockCode,
            productName: stateStockName || stockName || stockCode || '',
            market: '',
            assetClass: '',
            currentPrice: currentPrice || 0,
            priceChangeRate: changeRate || 0,
        }
        : undefined);

    const currentHolding = holdings.find((h) => h.ticker === stockCode);

    return (
        <PageContainer className="bg-background min-h-screen pb-32">
            {/* 상단 네비게이션 */}
            <div className="flex items-center justify-between mb-8">
                <button
                    onClick={() => navigate(-1)}
                    className="p-2 -ml-2 hover:bg-muted rounded-full transition-colors"
                >
                    <ArrowLeft className="w-6 h-6 text-foreground" />
                </button>
                <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-semibold tracking-wider ${isLive ? 'bg-red-50 text-red-500' : 'bg-gray-100 text-gray-400'
                    }`}>
                    <div className={`w-1.5 h-1.5 rounded-full ${isLive ? 'bg-red-500 animate-pulse' : 'bg-gray-400'}`} />
                    {isLive ? 'LIVE' : '장 마감'}
                </div>
            </div>

            {/* 종목 정보 헤더 */}
            <div className="mb-8">
                <div className="flex items-baseline gap-2 mb-1">
                    <h1 className="text-2xl font-semibold text-foreground">
                        {displayName}
                    </h1>
                    <span className="text-sm font-semibold text-muted-foreground">{stockCode}</span>
                </div>

                <div className="flex items-baseline gap-2">
                    <span className={`text-4xl font-semibold tracking-tight ${isUp ? 'text-red-500' : 'text-blue-500'}`}>
                        {currentPrice.toLocaleString()}
                    </span>
                    <span className="text-lg font-semibold text-foreground">원</span>
                </div>

                <div className={`flex items-center gap-1 mt-1 font-semibold text-sm ${isUp ? 'text-red-500' : 'text-blue-500'}`}>
                    <span>{isUp ? '▲' : '▼'} {Math.abs(changePrice).toLocaleString()}</span>
                    <span>({isUp ? '+' : ''}{changeRate.toFixed(2)}%)</span>
                </div>
            </div>

            {/* 메인 차트 카드 */}
            <div className="bg-white rounded-3xl p-4 shadow-vitality border border-white/50 mb-6">
                <div className="flex items-center justify-between mb-4 px-2">
                    <div className="flex items-center gap-2">
                        <Activity className="w-4 h-4 text-primary" />
                        <span className="text-xs font-semibold text-muted-foreground tracking-widest">시세 분석</span>
                    </div>

                    {/* 실시간/전체 모드 전환 버튼 */}
                    <div className="flex gap-1 bg-slate-100 p-0.5 rounded-lg">
                        {(['LIVE', 'ALL'] as const).map((m) => (
                            <button
                                key={m}
                                onClick={() => setViewMode(m)}
                                className={`px-3 py-1 rounded-md text-[10px] font-bold transition-all ${
                                    viewMode === m 
                                        ? 'bg-white text-primary shadow-sm' 
                                        : 'text-slate-400 hover:text-slate-600'
                                }`}
                            >
                                {m === 'LIVE' ? '실시간' : '전체'}
                            </button>
                        ))}
                    </div>
                </div>
                {isLoading ? (
                    <div className="w-full h-[280px] flex items-center justify-center">
                        <div className="flex flex-col items-center gap-2">
                            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                            <p className="text-xs text-muted-foreground font-semibold">데이터를 불러오는 중...</p>
                        </div>
                    </div>
                ) : chartData.length === 0 ? (
                    <div className="w-full h-[280px] flex items-center justify-center">
                        <div className="flex flex-col items-center gap-3 text-center">
                            <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center text-2xl">🌙</div>
                            <p className="text-sm font-semibold text-foreground">장 마감</p>
                            <p className="text-xs text-muted-foreground leading-relaxed">
                                거래 시간(09:00 ~ 15:30)에<br />실시간 차트가 표시됩니다.
                            </p>
                        </div>
                    </div>
                ) : (
                    <CandleChart data={chartData} viewMode={viewMode} />
                )}
            </div>

            {/* 지표 요약 그리드 */}
            <div className="grid grid-cols-2 gap-3 mb-8">
                <div className="bg-white rounded-2xl p-4 border border-white/50 shadow-sm">
                    <div className="flex items-center gap-2 mb-2">
                        <TrendingUp className="w-3.5 h-3.5 text-orange-400" />
                        <span className="text-[10px] font-semibold text-muted-foreground uppercase">강도지수 (RSI)</span>
                    </div>
                    <p className={`text-lg font-semibold ${rsi && rsi > 70 ? 'text-red-500' : rsi && rsi < 30 ? 'text-blue-500' : 'text-foreground'}`}>
                        {rsi ? rsi.toFixed(1) : '-'}
                    </p>
                    <div className="w-full bg-muted h-1 rounded-full mt-2 overflow-hidden">
                        <div
                            className="h-full bg-orange-400 transition-all duration-500"
                            style={{ width: `${rsi || 0}%` }}
                        />
                    </div>
                </div>

                <div className="bg-white rounded-2xl p-4 border border-white/50 shadow-sm">
                    <div className="flex items-center gap-2 mb-2">
                        <BarChart3 className="w-3.5 h-3.5 text-purple-400" />
                        <span className="text-[10px] font-semibold text-muted-foreground uppercase">단기이평 (MA5)</span>
                    </div>
                    <p className="text-lg font-semibold text-foreground">
                        {chartData.length > 0 && chartData[chartData.length - 1].MA5
                            ? Math.round(chartData[chartData.length - 1].MA5!).toLocaleString()
                            : '-'}
                    </p>
                    <p className="text-[9px] text-muted-foreground font-semibold mt-1">5분 평균 가격</p>
                </div>
            </div>

            {/* 하단 플로팅 액션 바 */}
            <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] p-4 bg-white/80 backdrop-blur-xl border-t border-muted z-50">
                <div className="flex gap-3">
                    <button
                        onClick={() => setOrderMode('BUY')}
                        className="flex-1 h-14 bg-red-500 text-white rounded-2xl font-semibold text-lg shadow-lg shadow-red-200 active:scale-[0.98] transition-all"
                    >
                        매수
                    </button>
                    <button
                        onClick={() => setOrderMode('SELL')}
                        className="flex-1 h-14 bg-blue-500 text-white rounded-2xl font-semibold text-lg shadow-lg shadow-blue-200 active:scale-[0.98] transition-all"
                    >
                        매도
                    </button>
                </div>
            </div>

            {/* 주문 시트 */}
            {orderMode && effectiveEtf && (
                <OrderSheet
                    etf={{
                        ...effectiveEtf,
                        currentPrice: currentPrice || effectiveEtf.currentPrice,
                        priceChangeRate: chartData.length > 0 ? changeRate : effectiveEtf.priceChangeRate,
                    }}
                    holding={currentHolding}
                    mode={orderMode}
                    onClose={() => setOrderMode(null)}
                />
            )}
        </PageContainer>
    );
}