import { useEffect, useRef, useState } from 'react';
import type { CandlePoint, WSMessage } from '@/types/invest';

const WS_BASE_URL = import.meta.env.VITE_WS_URL || `${window.location.protocol === 'https:' ? 'wss' : 'ws'}://${window.location.host}`;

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

        let isActive = true;
        const ws = new WebSocket(`${WS_BASE_URL}/ws/indicators/${stockCode}`);
        wsRef.current = ws;

        ws.onopen = () => {
            if (!isActive) { ws.close(); return; }
            console.log(`[WS] 연결됨: ${stockCode}`);
            setIsConnected(true);
        };

        ws.onmessage = (event) => {
            if (!isActive) return;
            try {
                const data: WSMessage = JSON.parse(event.data);

                if (data.RSI) setRsi(parseFloat(data.RSI));
                if (data.stockName) setStockName(data.stockName);
                if (!data.candle) return;

                const { candle, MA5, MA20, MA60 } = data;
                // Python 서버는 UTC 기준 타임스탬프를 Z 없이 전송
                // → 'Z' 추가로 UTC로 강제 파싱 후 로컬(KST) 시간으로 변환
                const rawMinute: string = candle.minute;
                const utcDate = new Date(
                    rawMinute.endsWith('Z') || rawMinute.includes('+')
                        ? rawMinute
                        : rawMinute + 'Z'
                );
                const time = utcDate.toLocaleTimeString('ko-KR', {
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: false,
                });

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
            if (!isActive) return;
            console.log(`[WS] 연결 종료: ${stockCode}`);
            setIsConnected(false);
        };

        ws.onerror = (e) => {
            if (!isActive) return;
            console.error('[WS] 에러:', e);
        };

        return () => {
            isActive = false;
            // React StrictMode에서 마운트 즉시 언마운트될 때 CONNECTING 상태에서 close하면
            // 콘솔에 에러가 출력되므로, OPEN 된 직후에 닫히도록 리스너를 추가함
            if (ws.readyState === WebSocket.CONNECTING) {
                ws.addEventListener('open', () => ws.close());
            } else {
                ws.close();
            }
        };
    }, [stockCode]);

    return { chartData, isConnected, rsi, stockName };
}