import { useEffect, useRef, useState } from 'react';
import type { CandlePoint, WSMessage } from '@/types/invest';

const WS_BASE_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:8000';

interface UseStockWebSocketReturn {
    chartData: CandlePoint[];
    isConnected: boolean;
    rsi: number | null;
    stockName: string | null;
}

export function useStockWebSocket(
    stockCode: string | undefined,
    initialHistory: CandlePoint[] = []
): UseStockWebSocketReturn {
    const [chartData, setChartData] = useState<CandlePoint[]>(initialHistory);
    const [isConnected, setIsConnected] = useState(false);
    const [rsi, setRsi] = useState<number | null>(null);
    const [stockName, setStockName] = useState<string | null>(null);
    const wsRef = useRef<WebSocket | null>(null);

    useEffect(() => {
        if (initialHistory.length > 0) {
            setChartData(initialHistory);
        }
    }, [initialHistory]);

    useEffect(() => {
        if (!stockCode) return;

        const ws = new WebSocket(`${WS_BASE_URL}/ws/indicators/${stockCode}`);
        wsRef.current = ws;

        ws.onopen = () => {
            console.log(`[WS] 연결됨: ${stockCode}`);
            setIsConnected(true);
        };

        ws.onmessage = (event) => {
            try {
                const data: WSMessage = JSON.parse(event.data);

                if (data.RSI) setRsi(parseFloat(data.RSI));
                if (data.stockName) setStockName(data.stockName);
                if (!data.candle) return;

                const { candle, MA5, MA20, MA60 } = data;
                const time = candle.minute.slice(11, 16);

                const newPoint: CandlePoint = {
                    time,
                    open: candle.open,
                    high: candle.high,
                    low: candle.low,
                    close: candle.close,
                    MA5: MA5 ? parseFloat(MA5) : null,
                    MA20: MA20 ? parseFloat(MA20) : null,
                    MA60: MA60 ? parseFloat(MA60) : null,
                };

                setChartData(prev => {
                    if (prev.length > 0 && prev[prev.length - 1].time === time) {
                        const updated = [...prev];
                        updated[updated.length - 1] = newPoint;
                        return updated;
                    }
                    return [...prev, newPoint];
                });

            } catch (e) {
                console.error('[WS] 파싱 실패:', e);
            }
        };

        ws.onclose = () => {
            console.log(`[WS] 연결 종료: ${stockCode}`);
            setIsConnected(false);
        };

        ws.onerror = (e) => {
            console.error('[WS] 에러:', e);
        };

        return () => ws.close();
    }, [stockCode]);

    return { chartData, isConnected, rsi, stockName };
}