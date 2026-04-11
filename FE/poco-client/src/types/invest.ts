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

export interface WSMessage {
    stockCode: string;
    stockName?: string;
    currentPrice?: number;
    MA5?: string;
    MA20?: string;
    MA60?: string;
    RSI?: string;
    candle?: {
        open: number;
        high: number;
        low: number;
        close: number;
        minute: string;
    };
}

export interface StockHistory {
    stockCode: string;
    history: CandlePoint[];
}