
import { useState } from 'react';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { ChevronRight, Edit3 } from 'lucide-react';
import type { Screen } from '@/shared/lib/store';

interface ScreenProps {
  onNavigate: (screen: Screen) => void;
}

// 12. Budget Input Screen
export function BudgetInputScreen({ onNavigate }: ScreenProps) {
  const [salary, setSalary] = useState('3,500,000');
  const [payDay, setPayDay] = useState('25');
  const [expectedExpense, setExpectedExpense] = useState('2,100,000');

  return (
    <div className="h-full flex flex-col px-6 pt-16 pb-8">
      <div className="flex-1">
        <h1 className="text-xl font-bold text-[var(--toss-gray-900)] mb-2">
          급여 정보를 입력해주세요
        </h1>
        <p className="text-[var(--toss-gray-500)] mb-8">
          예산 추천을 위해 필요해요
        </p>

        <div className="space-y-6">
          <div>
            <label className="text-sm text-[var(--toss-gray-600)] mb-2 block">월 급여</label>
            <div className="relative">
              <Input
                value={salary}
                onChange={(e) => setSalary(e.target.value)}
                className="h-14 rounded-xl bg-[var(--toss-gray-50)] border-0 text-base pr-12"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--toss-gray-500)]">원</span>
            </div>
          </div>
          <div>
            <label className="text-sm text-[var(--toss-gray-600)] mb-2 block">급여일</label>
            <div className="relative">
              <Input
                value={payDay}
                onChange={(e) => setPayDay(e.target.value)}
                className="h-14 rounded-xl bg-[var(--toss-gray-50)] border-0 text-base pr-12"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--toss-gray-500)]">일</span>
            </div>
          </div>
          <div>
            <label className="text-sm text-[var(--toss-gray-600)] mb-2 block">예상 월 지출</label>
            <div className="relative">
              <Input
                value={expectedExpense}
                onChange={(e) => setExpectedExpense(e.target.value)}
                className="h-14 rounded-xl bg-[var(--toss-gray-50)] border-0 text-base pr-12"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--toss-gray-500)]">원</span>
            </div>
          </div>
        </div>
      </div>
      <Button
        onClick={() => onNavigate('budget-recommendation')}
        className="w-full h-14 rounded-2xl text-base font-semibold bg-[var(--toss-blue)] hover:bg-[var(--toss-blue)]/90"
      >
        예산 추천 받기
      </Button>
    </div>
  );
}

// 13. Budget Recommendation Screen
export function BudgetRecommendationScreen({ onNavigate }: ScreenProps) {
  const categories = [
    { name: '식비', amount: 600000, percentage: 28, color: 'bg-[var(--toss-blue)]' },
    { name: '생활비', amount: 500000, percentage: 24, color: 'bg-[var(--toss-green)]' },
    { name: '여가', amount: 400000, percentage: 19, color: 'bg-[var(--toss-yellow)]' },
    { name: '비상금', amount: 300000, percentage: 14, color: 'bg-[var(--toss-gray-400)]' },
    { name: '저축', amount: 300000, percentage: 15, color: 'bg-[var(--toss-pink)]' },
  ];

  return (
    <div className="h-full flex flex-col px-6 pt-16 pb-8">
      <div className="flex-1">
        <h1 className="text-xl font-bold text-[var(--toss-gray-900)] mb-2">
          20대 평균 데이터 기반<br />추천 예산이에요
        </h1>
        <p className="text-[var(--toss-gray-500)] mb-8">
          비슷한 소득 수준의 또래 데이터를 분석했어요
        </p>

        <div className="bg-white border border-[var(--toss-gray-200)] rounded-3xl p-6">
          <div className="mb-6">
            <div className="flex h-4 rounded-full overflow-hidden">
              {categories.map((cat, i) => (
                <div
                  key={i}
                  className={`${cat.color} h-full`}
                  style={{ width: `${cat.percentage}%` }}
                />
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {categories.map((cat, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${cat.color}`} />
                  <span className="text-[var(--toss-gray-700)]">{cat.name}</span>
                </div>
                <div className="text-right">
                  <span className="font-semibold text-[var(--toss-gray-900)]">
                    {cat.amount.toLocaleString()}원
                  </span>
                  <span className="text-sm text-[var(--toss-gray-500)] ml-2">
                    {cat.percentage}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <Button
        onClick={() => onNavigate('category-ratio')}
        className="w-full h-14 rounded-2xl text-base font-semibold bg-[var(--toss-blue)] hover:bg-[var(--toss-blue)]/90"
      >
        이 예산으로 시작하기
      </Button>
    </div>
  );
}

// 14. Category Ratio Screen
export function CategoryRatioScreen({ onNavigate }: ScreenProps) {
  const [ratios, setRatios] = useState([
    { name: '식비', percentage: 28 },
    { name: '생활비', percentage: 24 },
    { name: '여가', percentage: 19 },
    { name: '비상금', percentage: 14 },
    { name: '저축', percentage: 15 },
  ]);

  return (
    <div className="h-full flex flex-col px-6 pt-16 pb-8">
      <div className="flex-1">
        <h1 className="text-xl font-bold text-[var(--toss-gray-900)] mb-2">
          카테고리 비율을<br />조절해보세요
        </h1>
        <p className="text-[var(--toss-gray-500)] mb-8">
          각 카테고리를 눌러 비율을 수정할 수 있어요
        </p>

        <div className="space-y-3">
          {ratios.map((ratio, i) => (
            <button
              key={i}
              className="w-full flex items-center justify-between p-4 bg-white border border-[var(--toss-gray-200)] rounded-2xl hover:border-[var(--toss-blue)] transition-colors"
            >
              <span className="font-medium text-[var(--toss-gray-800)]">{ratio.name}</span>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold text-[var(--toss-blue)]">{ratio.percentage}%</span>
                <ChevronRight className="w-5 h-5 text-[var(--toss-gray-400)]" />
              </div>
            </button>
          ))}
        </div>

        <div className="mt-6 p-4 bg-[var(--toss-blue-light)] rounded-2xl">
          <p className="text-sm text-[var(--toss-blue)] text-center">
            총 합계: <span className="font-bold">100%</span>
          </p>
        </div>
      </div>
      <Button
        onClick={() => onNavigate('budget-edit')}
        className="w-full h-14 rounded-2xl text-base font-semibold bg-[var(--toss-blue)] hover:bg-[var(--toss-blue)]/90"
      >
        상세 금액 수정하기
      </Button>
    </div>
  );
}

// 15. Budget Edit Screen
export function BudgetEditScreen({ onNavigate }: ScreenProps) {
  const budgets = [
    { name: '식비 통장', amount: 600000, percentage: 28, color: 'bg-[var(--toss-blue)]' },
    { name: '생활비 통장', amount: 500000, percentage: 24, color: 'bg-[var(--toss-green)]' },
    { name: '여가 통장', amount: 400000, percentage: 19, color: 'bg-[var(--toss-yellow)]' },
    { name: '비상금 통장', amount: 300000, percentage: 14, color: 'bg-[var(--toss-gray-400)]' },
    { name: '저축 통장', amount: 300000, percentage: 15, color: 'bg-[var(--toss-pink)]' },
  ];

  return (
    <div className="h-full flex flex-col px-6 pt-16 pb-8">
      <div className="flex-1">
        <h1 className="text-xl font-bold text-[var(--toss-gray-900)] mb-2">
          내 예산안
        </h1>
        <p className="text-[var(--toss-gray-500)] mb-8">
          금액을 직접 수정할 수 있어요
        </p>

        <div className="space-y-3">
          {budgets.map((budget, i) => (
            <div
              key={i}
              className="flex items-center justify-between p-4 bg-white border border-[var(--toss-gray-200)] rounded-2xl"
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
                <Edit3 className="w-4 h-4 text-[var(--toss-gray-400)]" />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 p-4 bg-[var(--toss-gray-50)] rounded-2xl">
          <div className="flex justify-between">
            <span className="text-[var(--toss-gray-600)]">총 예산</span>
            <span className="font-bold text-[var(--toss-gray-900)]">2,100,000원</span>
          </div>
        </div>
      </div>
      <Button
        onClick={() => onNavigate('peer-comparison')}
        className="w-full h-14 rounded-2xl text-base font-semibold bg-[var(--toss-blue)] hover:bg-[var(--toss-blue)]/90"
      >
        예산 설정 완료
      </Button>
    </div>
  );
}

// 16. Peer Comparison Screen
export function PeerComparisonScreen({ onNavigate }: ScreenProps) {
  const comparisons = [
    { name: '식비', mine: 28, avg: 25, diff: '+3%' },
    { name: '생활비', mine: 24, avg: 26, diff: '-2%' },
    { name: '여가', mine: 19, avg: 15, diff: '+4%', highlight: true },
    { name: '비상금', mine: 14, avg: 18, diff: '-4%', warning: true },
    { name: '저축', mine: 15, avg: 16, diff: '-1%' },
  ];

  return (
    <div className="h-full flex flex-col px-6 pt-16 pb-8">
      <div className="flex-1">
        <h1 className="text-xl font-bold text-[var(--toss-gray-900)] mb-2">
          또래와 비교해봤어요
        </h1>
        <p className="text-[var(--toss-gray-500)] mb-8">
          나의 예산 vs 20대 평균
        </p>

        <div className="bg-white border border-[var(--toss-gray-200)] rounded-3xl p-6">
          <div className="space-y-5">
            {comparisons.map((comp, i) => (
              <div key={i}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-[var(--toss-gray-600)]">{comp.name}</span>
                  <span className={`text-sm font-semibold ${
                    comp.highlight ? 'text-[var(--toss-pink)]' : 
                    comp.warning ? 'text-[var(--toss-red)]' : 
                    'text-[var(--toss-gray-600)]'
                  }`}>
                    {comp.diff}
                  </span>
                </div>
                <div className="flex gap-2 h-3">
                  <div 
                    className={`rounded-full ${
                      comp.highlight ? 'bg-[var(--toss-pink)]' : 
                      comp.warning ? 'bg-[var(--toss-red-light)]' : 
                      'bg-[var(--toss-blue)]'
                    }`}
                    style={{ width: `${comp.mine * 2}%` }}
                  />
                  <div 
                    className="rounded-full bg-[var(--toss-gray-200)]"
                    style={{ width: `${comp.avg * 2}%` }}
                  />
                </div>
                <div className="flex justify-between mt-1 text-xs text-[var(--toss-gray-500)]">
                  <span>나 {comp.mine}%</span>
                  <span>평균 {comp.avg}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 p-4 bg-[var(--toss-pink-light)] rounded-2xl">
          <p className="text-sm text-[var(--toss-pink)]">
            여가비가 평균보다 높아요. 조금 줄여볼까요?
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
