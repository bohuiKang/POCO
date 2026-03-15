
import { useState } from 'react';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Home, BarChart2, TrendingUp, CreditCard, X, Check, ChevronRight, AlertTriangle } from 'lucide-react';
import type { Screen } from '@/shared/lib/store';

interface ScreenProps {
  onNavigate: (screen: Screen) => void;
}

// Tab Bar
function TabBar({ currentTab, onTabChange }: { currentTab: string; onTabChange: (tab: string) => void }) {
  const tabs = [
    { id: 'home', icon: Home, label: '홈' },
    { id: 'report', icon: BarChart2, label: '리포트' },
    { id: 'securities', icon: TrendingUp, label: '증권' },
  ];

  return (
    <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[375px] bg-white border-t border-[var(--toss-gray-200)] px-6 py-3 pb-8">
      <div className="flex justify-around">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`flex flex-col items-center gap-1 ${
              currentTab === tab.id ? 'text-[var(--toss-blue)]' : 'text-[var(--toss-gray-400)]'
            }`}
          >
            <tab.icon className="w-6 h-6" />
            <span className="text-xs font-medium">{tab.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

// 27. Card Recommendation Intro Screen
export function CardRecommendationIntroScreen({ onNavigate }: ScreenProps) {
  return (
    <div className="h-full flex flex-col px-6 pt-16 pb-8">
      <div className="flex-1 flex flex-col items-center justify-center text-center">
        <div className="w-32 h-20 bg-gradient-to-br from-[var(--toss-blue)] to-[#5a6bd6] rounded-xl mb-8 flex items-center justify-center shadow-lg">
          <CreditCard className="w-12 h-12 text-white" />
        </div>
        <h1 className="text-xl font-bold text-[var(--toss-gray-900)] mb-3">
          지금의 소비 내역을<br />바탕으로 카드를 추천해드려요
        </h1>
        <p className="text-[var(--toss-gray-500)]">
          나에게 맞는 혜택을 찾아보세요
        </p>
      </div>
      <Button
        onClick={() => onNavigate('card-recommendation-result')}
        className="w-full h-14 rounded-2xl text-base font-semibold bg-[var(--toss-blue)] hover:bg-[var(--toss-blue)]/90"
      >
        카드 추천 받기
      </Button>
    </div>
  );
}

// 28. Card Recommendation Result Screen
export function CardRecommendationResultScreen({ onNavigate }: ScreenProps) {
  const recommendedCards = [
    { name: '토스 프라임 카드', benefit: '온라인 쇼핑 5% 할인', match: 95 },
    { name: 'KB 마이핏 카드', benefit: '외식 3% 적립', match: 88 },
  ];

  return (
    <div className="h-full flex flex-col px-6 pt-16 pb-8 overflow-y-auto">
      <h1 className="text-xl font-bold text-[var(--toss-gray-900)] mb-2">
        추천 카드
      </h1>
      <p className="text-[var(--toss-gray-500)] mb-6">
        김토스님의 소비 패턴에 맞는 카드예요
      </p>

      {/* Main Recommendation */}
      <div className="bg-gradient-to-br from-[var(--toss-blue)] to-[#5a6bd6] rounded-3xl p-6 text-white mb-6">
        <div className="flex justify-between items-start mb-4">
          <span className="text-sm bg-white/20 px-3 py-1 rounded-full">Best Match</span>
          <span className="text-lg font-bold">95%</span>
        </div>
        <div className="w-full h-24 bg-white/10 rounded-xl mb-4 flex items-center justify-center">
          <CreditCard className="w-16 h-16 text-white/80" />
        </div>
        <h2 className="text-xl font-bold mb-2">토스 프라임 카드</h2>
        <p className="text-sm opacity-80 mb-4">온라인 쇼핑 5% 할인 + 배달 3% 적립</p>
        <button
          onClick={() => onNavigate('card-detail-sheet')}
          className="w-full py-3 bg-white text-[var(--toss-blue)] rounded-xl font-semibold"
        >
          자세히 보기
        </button>
      </div>

      {/* Reason Card */}
      <div className="bg-[var(--toss-blue-light)] rounded-2xl p-4 mb-6">
        <p className="text-sm font-semibold text-[var(--toss-blue)] mb-2">추천 이유</p>
        <p className="text-sm text-[var(--toss-gray-700)]">
          김토스님은 온라인 쇼핑과 배달앱 결제가 전체의 42%를 차지해요. 이 카드로 월 최대 45,000원 절약할 수 있어요.
        </p>
      </div>

      {/* Other Cards */}
      <h3 className="text-sm font-semibold text-[var(--toss-gray-600)] mb-3">다른 추천 카드</h3>
      <div className="space-y-3">
        {recommendedCards.slice(1).map((card, i) => (
          <button
            key={i}
            onClick={() => onNavigate('card-detail-sheet')}
            className="w-full flex items-center gap-4 p-4 bg-white border border-[var(--toss-gray-200)] rounded-2xl"
          >
            <div className="w-12 h-8 bg-[var(--toss-gray-200)] rounded-lg flex items-center justify-center">
              <CreditCard className="w-6 h-6 text-[var(--toss-gray-400)]" />
            </div>
            <div className="flex-1 text-left">
              <p className="font-medium text-[var(--toss-gray-800)]">{card.name}</p>
              <p className="text-xs text-[var(--toss-gray-500)]">{card.benefit}</p>
            </div>
            <span className="text-sm font-semibold text-[var(--toss-blue)]">{card.match}%</span>
          </button>
        ))}
      </div>

      <button 
        onClick={() => onNavigate('home')}
        className="mt-6 text-center text-sm text-[var(--toss-gray-500)]"
      >
        홈으로 돌아가기
      </button>
    </div>
  );
}

// 29. Card Detail Sheet Screen
export function CardDetailSheetScreen({ onNavigate }: ScreenProps) {
  return (
    <div className="h-full flex flex-col">
      {/* Background overlay */}
      <div 
        className="flex-1 bg-black/50"
        onClick={() => onNavigate('card-recommendation-result')}
      />
      
      {/* Bottom Sheet */}
      <div className="bg-white rounded-t-3xl p-6 pb-8">
        <div className="w-12 h-1 bg-[var(--toss-gray-300)] rounded-full mx-auto mb-6" />
        
        <div className="flex items-start gap-4 mb-6">
          <div className="w-20 h-12 bg-gradient-to-br from-[var(--toss-blue)] to-[#5a6bd6] rounded-lg flex items-center justify-center">
            <CreditCard className="w-8 h-8 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[var(--toss-gray-900)]">토스 프라임 카드</h2>
            <p className="text-sm text-[var(--toss-gray-500)]">연회비 무료</p>
          </div>
        </div>

        <div className="space-y-4 mb-6">
          <div className="p-4 bg-[var(--toss-gray-50)] rounded-2xl">
            <p className="text-sm text-[var(--toss-gray-500)] mb-1">전월 실적 조건</p>
            <p className="font-semibold text-[var(--toss-gray-800)]">30만원 이상</p>
          </div>
          <div className="p-4 bg-[var(--toss-gray-50)] rounded-2xl">
            <p className="text-sm text-[var(--toss-gray-500)] mb-1">주요 혜택</p>
            <ul className="space-y-2 mt-2">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[var(--toss-blue)]" />
                <span className="text-sm text-[var(--toss-gray-700)]">온라인 쇼핑 5% 할인</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[var(--toss-blue)]" />
                <span className="text-sm text-[var(--toss-gray-700)]">배달앱 3% 적립</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[var(--toss-blue)]" />
                <span className="text-sm text-[var(--toss-gray-700)]">스트리밍 구독료 10% 할인</span>
              </li>
            </ul>
          </div>
          <div className="p-4 bg-[var(--toss-blue-light)] rounded-2xl">
            <p className="text-sm text-[var(--toss-blue)]">
              김토스님의 소비 패턴으로 월 <span className="font-bold">45,000원</span> 절약 예상
            </p>
          </div>
        </div>

        <Button
          onClick={() => onNavigate('home')}
          className="w-full h-14 rounded-2xl text-base font-semibold bg-[var(--toss-blue)] hover:bg-[var(--toss-blue)]/90"
        >
          카드 신청하기
        </Button>
      </div>
    </div>
  );
}

// 30. Budget Alert Modal Screen
export function BudgetAlertModalScreen({ onNavigate }: ScreenProps) {
  return (
    <div className="h-full relative">
      {/* Home Screen Background (simplified) */}
      <div className="h-full opacity-50 px-6 pt-16">
        <div className="bg-[var(--toss-blue)] rounded-3xl p-6 text-white/50 mb-6">
          <p className="text-sm opacity-80 mb-1">KB국민 주거래통장</p>
          <p className="text-3xl font-bold mb-4">1,250,000원</p>
        </div>
      </div>

      {/* Modal Overlay */}
      <div className="absolute inset-0 bg-black/40 flex items-center justify-center px-6">
        <div className="bg-white rounded-3xl p-6 w-full max-w-sm">
          <div className="flex justify-center mb-4">
            <div className="w-12 h-12 bg-[var(--toss-blue-light)] rounded-full flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-[var(--toss-blue)]" />
            </div>
          </div>
          <h2 className="text-lg font-bold text-[var(--toss-gray-900)] text-center mb-2">
            남은 돈이 부족할 것 같아요
          </h2>
          <p className="text-sm text-[var(--toss-gray-500)] text-center mb-6">
            이번 달 예산의 85%를 사용했어요.<br />예산을 재조정해볼까요?
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => onNavigate('home')}
              className="flex-1 py-3 bg-[var(--toss-gray-100)] rounded-xl font-medium text-[var(--toss-gray-700)]"
            >
              아니요
            </button>
            <button
              onClick={() => onNavigate('home-highlighted')}
              className="flex-1 py-3 bg-[var(--toss-blue)] rounded-xl font-medium text-white"
            >
              재조정하기
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// 31. Home Highlighted Screen
export function HomeHighlightedScreen({ onNavigate }: ScreenProps) {
  const budgetChips = [
    { name: '식비', amount: 80000, total: 600000, warning: true, color: 'bg-[var(--toss-red-light)]', textColor: 'text-[var(--toss-red)]' },
    { name: '생활비', amount: 50000, total: 500000, warning: true, color: 'bg-[var(--toss-red-light)]', textColor: 'text-[var(--toss-red)]' },
    { name: '여가', amount: 180000, total: 400000, warning: false, color: 'bg-[var(--toss-yellow-light)]', textColor: 'text-[#b8860b]' },
    { name: '비상금', amount: 300000, total: 300000, warning: false, color: 'bg-[var(--toss-gray-100)]', textColor: 'text-[var(--toss-gray-600)]' },
  ];

  return (
    <div className="h-full flex flex-col pb-24">
      <div className="px-6 pt-16">
        {/* Warning Banner */}
        <div className="bg-[var(--toss-red-light)] rounded-2xl p-4 mb-6 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-[var(--toss-red)]" />
          <p className="text-sm text-[var(--toss-red)]">
            식비와 생활비 예산이 부족해요
          </p>
        </div>

        {/* Main Account Card */}
        <div className="bg-[var(--toss-blue)] rounded-3xl p-6 text-white mb-6">
          <p className="text-sm opacity-80 mb-1">KB국민 주거래통장</p>
          <p className="text-3xl font-bold mb-4">1,250,000원</p>
        </div>

        {/* Budget Chips with warnings */}
        <h2 className="text-lg font-bold text-[var(--toss-gray-900)] mb-4">내 예산</h2>
        <div className="grid grid-cols-2 gap-3 mb-6">
          {budgetChips.map((chip, i) => (
            <div
              key={i}
              className={`${chip.color} rounded-2xl p-4 ${chip.warning ? 'ring-2 ring-[var(--toss-red)]' : ''}`}
            >
              <div className="flex items-center justify-between mb-1">
                <p className={`text-sm font-medium ${chip.textColor}`}>{chip.name}</p>
                {chip.warning && <AlertTriangle className="w-4 h-4 text-[var(--toss-red)]" />}
              </div>
              <p className="text-lg font-bold text-[var(--toss-gray-900)]">
                {chip.amount.toLocaleString()}원
              </p>
              <p className="text-xs text-[var(--toss-gray-500)] mt-1">
                / {chip.total.toLocaleString()}원
              </p>
            </div>
          ))}
        </div>

        <Button
          onClick={() => onNavigate('budget-reallocation')}
          className="w-full h-14 rounded-2xl text-base font-semibold bg-[var(--toss-blue)] hover:bg-[var(--toss-blue)]/90"
        >
          예산 재배치하기
        </Button>
      </div>
    </div>
  );
}

// 32. Budget Reallocation Screen
export function BudgetReallocationScreen({ onNavigate }: ScreenProps) {
  return (
    <div className="h-full flex flex-col px-6 pt-16 pb-8">
      <div className="flex-1 flex flex-col items-center justify-center text-center">
        <div className="w-48 h-32 bg-[var(--toss-blue-light)] rounded-3xl flex flex-col items-center justify-center mb-8">
          <div className="w-12 h-12 border-4 border-[var(--toss-blue)] border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-[var(--toss-blue)] font-semibold">예산 재배치 중</p>
        </div>
        <h1 className="text-xl font-bold text-[var(--toss-gray-900)] mb-3">
          여유있는 항목에서<br />금액을 옮겨올게요
        </h1>
        <p className="text-[var(--toss-gray-500)]">
          비상금과 여가에서 식비로 이동합니다
        </p>
      </div>
      <Button
        onClick={() => onNavigate('budget-comparison')}
        className="w-full h-14 rounded-2xl text-base font-semibold bg-[var(--toss-blue)] hover:bg-[var(--toss-blue)]/90"
      >
        확인
      </Button>
    </div>
  );
}

// 33. Budget Comparison Screen
export function BudgetComparisonScreen({ onNavigate }: ScreenProps) {
  const beforeBudgets = [
    { name: '식비', amount: 80000, excluded: false },
    { name: '생활비', amount: 50000, excluded: false },
    { name: '여가', amount: 180000, excluded: true },
    { name: '비상금', amount: 300000, excluded: true },
  ];

  const afterBudgets = [
    { name: '식비', amount: 200000 },
    { name: '생활비', amount: 150000 },
    { name: '여가', amount: 80000 },
    { name: '비상금', amount: 180000 },
  ];

  return (
    <div className="h-full flex flex-col px-6 pt-16 pb-8">
      <div className="flex-1">
        <h1 className="text-xl font-bold text-[var(--toss-gray-900)] mb-2">
          재배치 완료
        </h1>
        <p className="text-[var(--toss-gray-500)] mb-6">
          우선순위가 낮은 항목을 줄였어요
        </p>

        <div className="grid grid-cols-2 gap-4">
          {/* Before */}
          <div>
            <p className="text-sm font-semibold text-[var(--toss-gray-500)] mb-3">변경 전</p>
            <div className="space-y-2">
              {beforeBudgets.map((b, i) => (
                <div
                  key={i}
                  className={`p-3 rounded-xl ${
                    b.excluded 
                      ? 'bg-[var(--toss-gray-100)] opacity-50' 
                      : 'bg-[var(--toss-red-light)]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[var(--toss-gray-600)]">{b.name}</span>
                    {b.excluded && <X className="w-3 h-3 text-[var(--toss-gray-400)]" />}
                  </div>
                  <p className="text-sm font-semibold text-[var(--toss-gray-800)]">
                    {b.amount.toLocaleString()}원
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* After */}
          <div>
            <p className="text-sm font-semibold text-[var(--toss-blue)] mb-3">변경 후</p>
            <div className="space-y-2">
              {afterBudgets.map((b, i) => (
                <div
                  key={i}
                  className="p-3 rounded-xl bg-[var(--toss-blue-light)]"
                >
                  <span className="text-xs text-[var(--toss-gray-600)]">{b.name}</span>
                  <p className="text-sm font-semibold text-[var(--toss-gray-800)]">
                    {b.amount.toLocaleString()}원
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 p-4 bg-[var(--toss-green-light)] rounded-2xl">
          <p className="text-sm text-[var(--toss-green)]">
            이제 이번 달을 무사히 마칠 수 있어요!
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

// 34. Securities Empty Screen
export function SecuritiesEmptyScreen({ onNavigate }: ScreenProps) {
  const handleTabChange = (tab: string) => {
    if (tab === 'home') onNavigate('home');
    else if (tab === 'report') onNavigate('report');
  };

  return (
    <div className="h-full flex flex-col pb-24">
      <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
        <div className="w-20 h-20 bg-[var(--toss-gray-100)] rounded-full flex items-center justify-center mb-6">
          <TrendingUp className="w-10 h-10 text-[var(--toss-gray-400)]" />
        </div>
        <h1 className="text-xl font-bold text-[var(--toss-gray-900)] mb-2">
          연동된 증권 계좌가 없어요
        </h1>
        <p className="text-[var(--toss-gray-500)] mb-8">
          증권 계좌를 연동하면 투자 현황을<br />한눈에 볼 수 있어요
        </p>
        <Button
          onClick={() => onNavigate('securities-input-1')}
          className="px-8 h-14 rounded-2xl text-base font-semibold bg-[var(--toss-blue)] hover:bg-[var(--toss-blue)]/90"
        >
          증권 계좌 연동하기
        </Button>
      </div>
      <TabBar currentTab="securities" onTabChange={handleTabChange} />
    </div>
  );
}

// 35. Securities Input 1 Screen
export function SecuritiesInput1Screen({ onNavigate }: ScreenProps) {
  return (
    <div className="h-full flex flex-col px-6 pt-16 pb-8">
      <div className="flex-1">
        <h1 className="text-xl font-bold text-[var(--toss-gray-900)] mb-2">
          증권 계좌 연동
        </h1>
        <p className="text-[var(--toss-gray-500)] mb-8">
          본인 확인 정보를 입력해주세요
        </p>

        <div className="space-y-4">
          <div>
            <label className="text-sm text-[var(--toss-gray-600)] mb-2 block">이름</label>
            <Input
              placeholder="이름을 입력해주세요"
              className="h-14 rounded-xl bg-[var(--toss-gray-50)] border-0 text-base"
            />
          </div>
          <div>
            <label className="text-sm text-[var(--toss-gray-600)] mb-2 block">주민등록번호</label>
            <div className="flex gap-3">
              <Input
                placeholder="앞 6자리"
                maxLength={6}
                className="h-14 rounded-xl bg-[var(--toss-gray-50)] border-0 text-base"
              />
              <Input
                type="password"
                placeholder="뒤 7자리"
                maxLength={7}
                className="h-14 rounded-xl bg-[var(--toss-gray-50)] border-0 text-base"
              />
            </div>
          </div>
        </div>
      </div>
      <Button
        onClick={() => onNavigate('securities-input-2')}
        className="w-full h-14 rounded-2xl text-base font-semibold bg-[var(--toss-blue)] hover:bg-[var(--toss-blue)]/90"
      >
        다음
      </Button>
    </div>
  );
}

// 36. Securities Input 2 Screen
export function SecuritiesInput2Screen({ onNavigate }: ScreenProps) {
  return (
    <div className="h-full flex flex-col px-6 pt-16 pb-8">
      <div className="flex-1">
        <h1 className="text-xl font-bold text-[var(--toss-gray-900)] mb-2">
          증권 계좌 정보
        </h1>
        <p className="text-[var(--toss-gray-500)] mb-8">
          계좌 정보를 입력해주세요
        </p>

        <div className="space-y-4">
          <div>
            <label className="text-sm text-[var(--toss-gray-600)] mb-2 block">증권사 선택</label>
            <button className="w-full h-14 rounded-xl bg-[var(--toss-gray-50)] px-4 flex items-center justify-between">
              <span className="text-[var(--toss-gray-500)]">증권사를 선택해주세요</span>
              <ChevronRight className="w-5 h-5 text-[var(--toss-gray-400)]" />
            </button>
          </div>
          <div>
            <label className="text-sm text-[var(--toss-gray-600)] mb-2 block">계좌번호</label>
            <Input
              placeholder="계좌번호를 입력해주세요"
              className="h-14 rounded-xl bg-[var(--toss-gray-50)] border-0 text-base"
            />
          </div>
          <div>
            <label className="text-sm text-[var(--toss-gray-600)] mb-2 block">계좌 비밀번호</label>
            <Input
              type="password"
              placeholder="4자리"
              maxLength={4}
              className="h-14 rounded-xl bg-[var(--toss-gray-50)] border-0 text-base"
            />
          </div>
          <div>
            <label className="text-sm text-[var(--toss-gray-600)] mb-2 block">보안 검증 코드</label>
            <Input
              placeholder="6자리 숫자"
              maxLength={6}
              className="h-14 rounded-xl bg-[var(--toss-gray-50)] border-0 text-base"
            />
          </div>
        </div>
      </div>
      <Button
        onClick={() => onNavigate('securities-complete')}
        className="w-full h-14 rounded-2xl text-base font-semibold bg-[var(--toss-blue)] hover:bg-[var(--toss-blue)]/90"
      >
        연동하기
      </Button>
    </div>
  );
}

// 37. Securities Complete Screen
export function SecuritiesCompleteScreen({ onNavigate }: ScreenProps) {
  return (
    <div className="h-full flex flex-col items-center justify-center px-6">
      <div className="w-48 h-48 bg-[var(--toss-blue-light)] rounded-3xl flex flex-col items-center justify-center mb-8">
        <div className="w-16 h-16 bg-[var(--toss-blue)] rounded-full flex items-center justify-center mb-4">
          <Check className="w-8 h-8 text-white" />
        </div>
        <p className="text-lg font-bold text-[var(--toss-blue)]">연동 완료!</p>
      </div>
      <p className="text-xl font-bold text-[var(--toss-gray-900)] mb-2">
        증권 계좌 연동 완료
      </p>
      <p className="text-[var(--toss-gray-500)] text-center mb-8">
        이제 투자 현황을 확인할 수 있어요
      </p>
      <Button
        onClick={() => onNavigate('securities-list')}
        className="w-full h-14 rounded-2xl text-base font-semibold bg-[var(--toss-blue)] hover:bg-[var(--toss-blue)]/90"
      >
        투자 현황 보기
      </Button>
    </div>
  );
}

// 38. Securities List Screen
export function SecuritiesListScreen({ onNavigate }: ScreenProps) {
  const handleTabChange = (tab: string) => {
    if (tab === 'home') onNavigate('home');
    else if (tab === 'report') onNavigate('report');
  };

  return (
    <div className="h-full flex flex-col pb-24">
      <div className="px-6 pt-16">
        <h1 className="text-xl font-bold text-[var(--toss-gray-900)] mb-6">증권</h1>

        {/* Account Card */}
        <div className="bg-white border border-[var(--toss-gray-200)] rounded-3xl p-6 mb-6">
          <p className="text-sm text-[var(--toss-gray-500)] mb-1">삼성증권 123-***-4567</p>
          <p className="text-2xl font-bold text-[var(--toss-gray-900)] mb-2">2,450,000원</p>
          <div className="flex items-center gap-1 text-[var(--toss-green)]">
            <TrendingUp className="w-4 h-4" />
            <span className="text-sm font-medium">+12.5% (273,000원)</span>
          </div>
        </div>

        {/* Empty Holdings */}
        <div className="bg-[var(--toss-gray-50)] rounded-2xl p-6 text-center mb-6">
          <p className="text-[var(--toss-gray-500)]">보유 종목이 없어요</p>
          <p className="text-sm text-[var(--toss-gray-400)] mt-1">ETF를 추천받아 보세요</p>
        </div>

        <Button
          onClick={() => onNavigate('etf-recommendation')}
          className="w-full h-14 rounded-2xl text-base font-semibold bg-[var(--toss-blue)] hover:bg-[var(--toss-blue)]/90"
        >
          ETF 추천받기
        </Button>
      </div>
      <TabBar currentTab="securities" onTabChange={handleTabChange} />
    </div>
  );
}

// 39. ETF Recommendation Screen
export function ETFRecommendationScreen({ onNavigate }: ScreenProps) {
  return (
    <div className="h-full flex flex-col px-6 pt-16 pb-8">
      <div className="flex-1">
        <h1 className="text-xl font-bold text-[var(--toss-gray-900)] mb-2">
          ETF 추천
        </h1>
        <p className="text-[var(--toss-gray-500)] mb-6">
          초보자에게 적합한 ETF를 추천해드려요
        </p>

        <div className="bg-white border border-[var(--toss-gray-200)] rounded-3xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-[var(--toss-blue-light)] rounded-xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-[var(--toss-blue)]" />
            </div>
            <div>
              <p className="font-bold text-[var(--toss-gray-900)]">KODEX 200</p>
              <p className="text-sm text-[var(--toss-gray-500)]">코스피 200 추종</p>
            </div>
          </div>

          <div className="p-4 bg-[var(--toss-gray-50)] rounded-2xl mb-4">
            <p className="text-sm text-[var(--toss-gray-600)] mb-2">이 ETF는 어떨까요?</p>
            <p className="text-[var(--toss-gray-800)]">
              안정적인 대형주 중심의 포트폴리오로, 장기 투자에 적합해요.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-[var(--toss-green-light)] rounded-xl">
              <p className="text-xs text-[var(--toss-gray-500)]">1년 수익률</p>
              <p className="font-bold text-[var(--toss-green)]">+8.5%</p>
            </div>
            <div className="p-3 bg-[var(--toss-gray-100)] rounded-xl">
              <p className="text-xs text-[var(--toss-gray-500)]">운용보수</p>
              <p className="font-bold text-[var(--toss-gray-800)]">0.15%</p>
            </div>
          </div>
        </div>
      </div>

      <Button
        onClick={() => onNavigate('etf-detail')}
        className="w-full h-14 rounded-2xl text-base font-semibold bg-[var(--toss-blue)] hover:bg-[var(--toss-blue)]/90"
      >
        구매하기
      </Button>
    </div>
  );
}

// 40. ETF Detail Screen
export function ETFDetailScreen({ onNavigate }: ScreenProps) {
  return (
    <div className="h-full flex flex-col px-6 pt-16 pb-8">
      <div className="flex-1">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold text-[var(--toss-gray-900)]">KODEX 200</h1>
            <p className="text-sm text-[var(--toss-gray-500)]">코스피 200 추종 ETF</p>
          </div>
          <p className="text-2xl font-bold text-[var(--toss-gray-900)]">32,450원</p>
        </div>

        {/* Chart Placeholder */}
        <div className="h-40 bg-[var(--toss-gray-50)] rounded-2xl mb-6 flex items-center justify-center">
          <p className="text-[var(--toss-gray-400)]">가격 차트</p>
        </div>

        <div className="space-y-4 mb-6">
          <div className="flex justify-between p-4 bg-[var(--toss-gray-50)] rounded-2xl">
            <span className="text-[var(--toss-gray-600)]">현재가</span>
            <span className="font-semibold text-[var(--toss-gray-900)]">32,450원</span>
          </div>
          <div className="flex justify-between p-4 bg-[var(--toss-gray-50)] rounded-2xl">
            <span className="text-[var(--toss-gray-600)]">1일 변동</span>
            <span className="font-semibold text-[var(--toss-green)]">+1.2%</span>
          </div>
          <div className="flex justify-between p-4 bg-[var(--toss-gray-50)] rounded-2xl">
            <span className="text-[var(--toss-gray-600)]">거래량</span>
            <span className="font-semibold text-[var(--toss-gray-900)]">1,234,567주</span>
          </div>
        </div>

        <div className="p-4 bg-[var(--toss-blue-light)] rounded-2xl">
          <p className="text-sm text-[var(--toss-blue)]">
            10만원 투자 시 예상 1년 수익: <span className="font-bold">8,500원</span>
          </p>
        </div>
      </div>

      <div className="flex gap-3">
        <button
          onClick={() => onNavigate('securities-list')}
          className="flex-1 h-14 rounded-2xl text-base font-semibold bg-[var(--toss-gray-100)] text-[var(--toss-gray-700)]"
        >
          취소
        </button>
        <Button
          onClick={() => onNavigate('home')}
          className="flex-1 h-14 rounded-2xl text-base font-semibold bg-[var(--toss-blue)] hover:bg-[var(--toss-blue)]/90"
        >
          구매하기
        </Button>
      </div>
    </div>
  );
}
