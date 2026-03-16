import { useState, useMemo } from 'react';
import type { CategoryExpense } from '../types/report.types';

export const useReportSummary = () => {
  const [period, setPeriod] = useState<'weekly' | 'monthly'>('weekly');

  // Stub data, would be fetched from API based on period
  const categories: CategoryExpense[] = useMemo(() => [
    { name: '식비', amount: 150000, percentage: 36, colorClass: 'bg-[var(--toss-blue)]' },
    { name: '생활비', amount: 120000, percentage: 29, colorClass: 'bg-[var(--toss-green)]' },
    { name: '여가', amount: 80000, percentage: 19, colorClass: 'bg-[var(--toss-yellow)]' },
    { name: '기타', amount: 65000, percentage: 16, colorClass: 'bg-[var(--toss-gray-400)]' },
  ], [period]);

  const totalAmount = useMemo(() => 
    categories.reduce((acc, cat) => acc + cat.amount, 0),
  [categories]);

  return {
    period,
    setPeriod,
    categories,
    totalAmount,
  };
};
