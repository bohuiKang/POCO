import { useState, useMemo } from 'react';
import type { ReportInsight, ReportCategoryExpenseDetail } from '../types/report.types';

export const useReportDetail = () => {
  const totalBudget = 1000000;
  const totalSpent = 700000;
  const totalPercentage = Math.round((totalSpent / totalBudget) * 100);

  const categories: ReportCategoryExpenseDetail[] = useMemo(() => [
    { name: '식비', spent: 150000, budget: 150000, percentage: 100 },
    { name: '생활비', spent: 120000, budget: 150000, percentage: 80 },
    { name: '여가', spent: 80000, budget: 150000, percentage: 53 },
    { name: '교통', spent: 45000, budget: 150000, percentage: 30 },
  ], []);

  const insights: ReportInsight[] = useMemo(() => [
    { title: '식비가 많이 나갔어요', desc: '외식비가 전주 대비 25% 증가했어요', type: 'warning' },
    { title: '교통비 절약 중', desc: '지난달보다 15% 줄었어요', type: 'success' },
  ], []);

  return {
    totalBudget,
    totalSpent,
    totalPercentage,
    categories,
    insights,
  };
};
