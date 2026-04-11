import { useEffect, useRef, useState } from 'react';

export interface CandlePoint {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  MA5?: number | null;
  MA20?: number | null;
  MA60?: number | null;
}

interface WSMessage {
  currentPrice: number;
  MA5?: number;
  MA20?: number;
  MA60?: number;
  RSI?: number;
  candle?: {
    open: number;
    high: number;
    low: number;
    close: number;
    minute: string;
  };
}

interface UseStockWebSocketReturn {
  chartData: CandlePoint[];
  isConnected: boolean;
  rsi: number | null;
}

const WS_BASE_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:8000';

export function useStockWebSocket(
  stockCode: string | undefined,
  initialHistory: CandlePoint[] = []
): UseStockWebSocketReturn {
  const [chartData, setChartData] = useState<CandlePoint[]>(initialHistory);
  const [isConnected, setIsConnected] = useState(false);
  const [rsi, setRsi] = useState<number | null>(null);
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
        console.log('[WS] 받은 데이터:', data);

        if (data.RSI) setRsi(data.RSI);
        if (!data.candle) return;

        const { candle, MA5, MA20, MA60 } = data;
        // "2026-03-20T09:01" → "09:01"
        const time = candle.minute.slice(11, 16);

        const newPoint: CandlePoint = {
          time,
          open: candle.open,
          high: candle.high,
          low: candle.low,
          close: candle.close,
          MA5: MA5 ?? null,
          MA20: MA20 ?? null,
          MA60: MA60 ?? null,
        };

        setChartData(prev => {
          // 같은 분봉이면 마지막 포인트 업데이트
          if (prev.length > 0 && prev[prev.length - 1].time === time) {
            const updated = [...prev];
            updated[updated.length - 1] = newPoint;
            return updated;
          }
          // 새 분봉이면 추가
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

    return () => {
      ws.close();
    };
  }, [stockCode]);

  return { chartData, isConnected, rsi };
}