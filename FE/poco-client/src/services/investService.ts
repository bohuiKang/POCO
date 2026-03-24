import apiClient from '@/lib/apiClient';
import type { StockHistory } from '@/types/invest';

const PYTHON_SERVER_URL = import.meta.env.VITE_PYTHON_SERVER_URL || 'http://localhost:8000';

export const fetchStockHistory = async (stockCode: string): Promise<StockHistory> => {
    const res = await fetch(`/invest-api/history/${stockCode}`);
    if (!res.ok) throw new Error(`히스토리 조회 실패: ${stockCode}`);
    return res.json();
};