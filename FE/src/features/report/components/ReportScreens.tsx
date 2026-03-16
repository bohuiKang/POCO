
import { useState } from 'react';
import { Button } from '@/shared/components/ui/button';
import { ArrowUp, ArrowDown, CreditCard } from 'lucide-react';
import { TabBar } from '@/shared/components/layout/TabBar';
import type { Screen } from '@/shared/lib/store';

interface ScreenProps {
  onNavigate: (screen: Screen) => void;
}



import { useReportSummary } from '../hooks/useReportSummary';
import { ReportPeriodTabs } from './ReportPeriodTabs';
import { ReportSummary } from './ReportSummary';
import { useReportDetail } from '../hooks/useReportDetail';
import { ReportDetailSummary } from './ReportDetailSummary';
import { ReportDetailCategoryBars } from './ReportDetailCategoryBars';
import { ReportDetailInsights } from './ReportDetailInsights';

// 22. Report Screen
export function ReportScreen({ onNavigate }: ScreenProps) {
  const { period, setPeriod, categories, totalAmount } = useReportSummary();

  const handleTabChange = (tab: string) => {
    if (tab === 'home') onNavigate('home');
    else if (tab === 'securities') onNavigate('securities-empty');
  };

  return (
    <div className="h-full flex flex-col pb-24">
      <div className="px-6 pt-16">
        <h1 className="text-xl font-bold text-[var(--toss-gray-900)] mb-6">소비 리포트</h1>

        <ReportPeriodTabs period={period} onPeriodChange={setPeriod} />
        
        <ReportSummary period={period} categories={categories} totalAmount={totalAmount} />

        {/* Bar Chart Card */}
        <button
          onClick={() => onNavigate('report-detail')}
          className="w-full bg-white border border-[var(--toss-gray-200)] rounded-3xl p-6 text-left"
        >
          <p className="text-sm text-[var(--toss-gray-500)] mb-2">지난주 대비</p>
          <p className="text-lg font-bold text-[var(--toss-red)] mb-4">+12% 증가</p>
          <div className="flex gap-2 h-20 items-end">
            {[65, 80, 45, 90, 70, 85, 100].map((h, i) => (
              <div
                key={i}
                className={`flex-1 rounded-t ${i === 6 ? 'bg-[var(--toss-blue)]' : 'bg-[var(--toss-gray-200)]'}`}
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
          <div className="flex justify-between mt-2 text-xs text-[var(--toss-gray-400)]">
            <span>월</span>
            <span>화</span>
            <span>수</span>
            <span>목</span>
            <span>금</span>
            <span>토</span>
            <span className="text-[var(--toss-blue)]">일</span>
          </div>
        </button>
      </div>

      <TabBar currentTab="report" onTabChange={handleTabChange} />
    </div>
  );
}

// 23. Report Detail Screen
export function ReportDetailScreen({ onNavigate }: ScreenProps) {
  const { totalPercentage, categories, insights } = useReportDetail();

  return (
    <div className="h-full flex flex-col pb-24 overflow-y-auto">
      <div className="px-6 pt-16">
        <h1 className="text-xl font-bold text-[var(--toss-gray-900)] mb-2">상세 분석</h1>
        <p className="text-[var(--toss-gray-500)] mb-6">이번 주 소비 패턴을 분석했어요</p>

        <ReportDetailSummary totalPercentage={totalPercentage} />
        
        <ReportDetailCategoryBars categories={categories} />
        
        <ReportDetailInsights insights={insights} />

        {/* Card Recommendation */}
        <button
          onClick={() => onNavigate('card-recommendation-intro')}
          className="w-full flex items-center gap-4 p-4 bg-[var(--toss-blue-light)] rounded-2xl mb-6"
        >
          <CreditCard className="w-8 h-8 text-[var(--toss-blue)]" />
          <div className="text-left">
            <p className="font-semibold text-[var(--toss-gray-800)]">맞춤 카드 추천</p>
            <p className="text-sm text-[var(--toss-gray-600)]">소비 패턴에 맞는 카드를 찾아보세요</p>
          </div>
        </button>

        <Button
          onClick={() => onNavigate('next-budget-suggestion')}
          className="w-full h-14 rounded-2xl text-base font-semibold bg-[var(--toss-blue)] hover:bg-[var(--toss-blue)]/90"
        >
          다음 달 예산 추천받기
        </Button>
      </div>
    </div>
  );
}

// 24. Next Budget Suggestion Screen
export function NextBudgetSuggestionScreen({ onNavigate }: ScreenProps) {
  const suggestions = [
    { name: '식비', current: 600000, suggested: 550000, change: -8 },
    { name: '생활비', current: 500000, suggested: 500000, change: 0 },
    { name: '여가', current: 400000, suggested: 350000, change: -12 },
    { name: '비상금', current: 300000, suggested: 350000, change: +17 },
    { name: '저축', current: 300000, suggested: 350000, change: +17 },
  ];

  return (
    <div className="h-full flex flex-col px-6 pt-16 pb-8">
      <div className="flex-1">
        <h1 className="text-xl font-bold text-[var(--toss-gray-900)] mb-2">
          다음 달 추천 예산
        </h1>
        <p className="text-[var(--toss-gray-500)] mb-6">
          이번 달 소비 패턴을 분석해 제안해요
        </p>

        <div className="bg-white border border-[var(--toss-gray-200)] rounded-3xl p-6 mb-4">
          <div className="mb-6">
            <div className="flex h-4 rounded-full overflow-hidden">
              <div className="bg-[var(--toss-blue)] h-full" style={{ width: '26%' }} />
              <div className="bg-[var(--toss-green)] h-full" style={{ width: '24%' }} />
              <div className="bg-[var(--toss-yellow)] h-full" style={{ width: '17%' }} />
              <div className="bg-[var(--toss-gray-400)] h-full" style={{ width: '17%' }} />
              <div className="bg-[var(--toss-pink)] h-full" style={{ width: '16%' }} />
            </div>
          </div>

          <div className="space-y-4">
            {suggestions.map((item, i) => (
              <div key={i} className="flex items-center justify-between">
                <span className="text-[var(--toss-gray-700)]">{item.name}</span>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-[var(--toss-gray-900)]">
                    {item.suggested.toLocaleString()}원
                  </span>
                  {item.change !== 0 && (
                    <span className={`text-xs flex items-center ${
                      item.change > 0 ? 'text-[var(--toss-blue)]' : 'text-[var(--toss-red)]'
                    }`}>
                      {item.change > 0 ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
                      {Math.abs(item.change)}%
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Button
        onClick={() => onNavigate('budget-adjustment-reason')}
        className="w-full h-14 rounded-2xl text-base font-semibold bg-[var(--toss-blue)] hover:bg-[var(--toss-blue)]/90"
      >
        왜 이렇게 추천하나요?
      </Button>
    </div>
  );
}

// 25. Budget Adjustment Reason Screen
export function BudgetAdjustmentReasonScreen({ onNavigate }: ScreenProps) {
  const reasons = [
    { 
      category: '식비', 
      from: 600000, 
      to: 550000, 
      reason: '외식 비용이 평균보다 높았어요. 조금 줄여볼까요?',
      color: 'bg-[var(--toss-blue)]'
    },
    { 
      category: '여가', 
      from: 400000, 
      to: 350000, 
      reason: '문화생활비가 예산을 초과했어요',
      color: 'bg-[var(--toss-yellow)]'
    },
    { 
      category: '비상금', 
      from: 300000, 
      to: 350000, 
      reason: '예상치 못한 지출에 대비해 늘려보세요',
      color: 'bg-[var(--toss-gray-400)]'
    },
  ];

  return (
    <div className="h-full flex flex-col px-6 pt-16 pb-8">
      <div className="flex-1">
        <h1 className="text-xl font-bold text-[var(--toss-gray-900)] mb-2">
          예산 조정 이유
        </h1>
        <p className="text-[var(--toss-gray-500)] mb-6">
          왜 이렇게 바꾸면 좋을지 설명해드릴게요
        </p>

        <div className="space-y-4">
          {reasons.map((item, i) => (
            <div key={i} className="bg-white border border-[var(--toss-gray-200)] rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <div className={`w-3 h-3 rounded-full ${item.color}`} />
                <span className="font-semibold text-[var(--toss-gray-800)]">{item.category}</span>
              </div>
              <div className="flex items-center gap-3 mb-3">
                <span className="text-[var(--toss-gray-500)]">{item.from.toLocaleString()}원</span>
                <span className="text-[var(--toss-gray-400)]">→</span>
                <span className="font-bold text-[var(--toss-blue)]">{item.to.toLocaleString()}원</span>
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  item.to > item.from 
                    ? 'bg-[var(--toss-blue-light)] text-[var(--toss-blue)]' 
                    : 'bg-[var(--toss-red-light)] text-[var(--toss-red)]'
                }`}>
                  {item.to > item.from ? '+' : ''}{((item.to - item.from) / item.from * 100).toFixed(0)}%
                </span>
              </div>
              <p className="text-sm text-[var(--toss-gray-600)]">{item.reason}</p>
            </div>
          ))}
        </div>
      </div>

      <Button
        onClick={() => onNavigate('adjusted-budget')}
        className="w-full h-14 rounded-2xl text-base font-semibold bg-[var(--toss-blue)] hover:bg-[var(--toss-blue)]/90"
      >
        이 예산으로 설정하기
      </Button>
    </div>
  );
}

// 26. Adjusted Budget Screen
export function AdjustedBudgetScreen({ onNavigate }: ScreenProps) {
  const budgets = [
    { name: '식비 통장', amount: 550000, percentage: 26, color: 'bg-[var(--toss-blue)]', changed: true },
    { name: '생활비 통장', amount: 500000, percentage: 24, color: 'bg-[var(--toss-green)]', changed: false },
    { name: '여가 통장', amount: 350000, percentage: 17, color: 'bg-[var(--toss-yellow)]', changed: true },
    { name: '비상금 통장', amount: 350000, percentage: 17, color: 'bg-[var(--toss-gray-400)]', changed: true },
    { name: '저축 통장', amount: 350000, percentage: 16, color: 'bg-[var(--toss-pink)]', changed: true },
  ];

  return (
    <div className="h-full flex flex-col px-6 pt-16 pb-8">
      <div className="flex-1">
        <h1 className="text-xl font-bold text-[var(--toss-gray-900)] mb-2">
          다음 달 예산이<br />설정되었어요
        </h1>
        <p className="text-[var(--toss-gray-500)] mb-6">
          변경된 항목을 확인해보세요
        </p>

        <div className="space-y-3">
          {budgets.map((budget, i) => (
            <div
              key={i}
              className={`flex items-center justify-between p-4 rounded-2xl ${
                budget.changed 
                  ? 'bg-[var(--toss-blue-light)] border border-[var(--toss-blue)]' 
                  : 'bg-white border border-[var(--toss-gray-200)]'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full ${budget.color}`} />
                <div>
                  <p className="font-medium text-[var(--toss-gray-800)]">{budget.name}</p>
                  <p className="text-xs text-[var(--toss-gray-500)]">{budget.percentage}%</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-[var(--toss-gray-900)]">
                  {budget.amount.toLocaleString()}원
                </span>
                {budget.changed && (
                  <span className="text-xs text-[var(--toss-blue)]">변경됨</span>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 p-4 bg-[var(--toss-green-light)] rounded-2xl">
          <p className="text-sm text-[var(--toss-green)]">
            총 예산 <span className="font-bold">2,100,000원</span>이 설정되었어요
          </p>
        </div>
      </div>

      <Button
        onClick={() => onNavigate('home')}
        className="w-full h-14 rounded-2xl text-base font-semibold bg-[var(--toss-blue)] hover:bg-[var(--toss-blue)]/90"
      >
        홈으로 가기
      </Button>
    </div>
  );
}
