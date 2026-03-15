
import { useState } from 'react';
import { Home, BarChart2, TrendingUp, ChevronRight, ArrowUpRight, ArrowDownLeft, Filter } from 'lucide-react';
import type { Screen } from '@/shared/lib/store';

interface ScreenProps {
  onNavigate: (screen: Screen) => void;
}

// Bottom Tab Bar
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

// 17 & 18. Main Home Screen with Budget Chips
export function HomeScreen({ onNavigate }: ScreenProps) {
  const budgetChips = [
    { name: '식비', amount: 450000, total: 600000, color: 'bg-[#e8ebff]', textColor: 'text-[var(--toss-blue)]' },
    { name: '생활비', amount: 320000, total: 500000, color: 'bg-[var(--toss-green-light)]', textColor: 'text-[var(--toss-green)]' },
    { name: '여가', amount: 180000, total: 400000, color: 'bg-[var(--toss-yellow-light)]', textColor: 'text-[#b8860b]' },
    { name: '비상금', amount: 300000, total: 300000, color: 'bg-[var(--toss-gray-100)]', textColor: 'text-[var(--toss-gray-600)]' },
  ];

  const handleTabChange = (tab: string) => {
    if (tab === 'report') onNavigate('report');
    else if (tab === 'securities') onNavigate('securities-empty');
  };

  return (
    <div className="h-full flex flex-col pb-24">
      <div className="px-6 pt-16">
        {/* Main Account Card */}
        <div className="bg-[var(--toss-blue)] rounded-3xl p-6 text-white mb-6">
          <p className="text-sm opacity-80 mb-1">KB국민 주거래통장</p>
          <p className="text-3xl font-bold mb-4">1,250,000원</p>
          <div className="flex gap-3">
            <button 
              onClick={() => onNavigate('transaction-detail')}
              className="flex-1 py-2 bg-white/20 rounded-xl text-sm font-medium"
            >
              거래내역
            </button>
            <button className="flex-1 py-2 bg-white/20 rounded-xl text-sm font-medium">
              이체하기
            </button>
          </div>
        </div>

        {/* Budget Chips */}
        <h2 className="text-lg font-bold text-[var(--toss-gray-900)] mb-4">내 예산</h2>
        <div className="grid grid-cols-2 gap-3 mb-6">
          {budgetChips.map((chip, i) => (
            <button
              key={i}
              onClick={() => onNavigate('transaction-detail')}
              className={`${chip.color} rounded-2xl p-4 text-left`}
            >
              <p className={`text-sm font-medium ${chip.textColor} mb-1`}>{chip.name}</p>
              <p className="text-lg font-bold text-[var(--toss-gray-900)]">
                {chip.amount.toLocaleString()}원
              </p>
              <div className="mt-2 h-1.5 bg-white/50 rounded-full overflow-hidden">
                <div 
                  className={`h-full ${chip.textColor.replace('text-', 'bg-')} rounded-full`}
                  style={{ width: `${(chip.amount / chip.total) * 100}%` }}
                />
              </div>
              <p className="text-xs text-[var(--toss-gray-500)] mt-1">
                / {chip.total.toLocaleString()}원
              </p>
            </button>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="flex gap-3">
          <button 
            onClick={() => onNavigate('budget-alert-modal')}
            className="flex-1 p-4 bg-[var(--toss-gray-50)] rounded-2xl text-center"
          >
            <p className="text-sm text-[var(--toss-gray-600)]">예산 알림</p>
          </button>
          <button 
            onClick={() => onNavigate('card-recommendation-intro')}
            className="flex-1 p-4 bg-[var(--toss-gray-50)] rounded-2xl text-center"
          >
            <p className="text-sm text-[var(--toss-gray-600)]">카드 추천</p>
          </button>
        </div>
      </div>

      <TabBar currentTab="home" onTabChange={handleTabChange} />
    </div>
  );
}

// 19. Transaction Detail Screen
export function TransactionDetailScreen({ onNavigate }: ScreenProps) {
  const transactions = [
    { date: '03.12', name: '스타벅스', amount: -5500, type: 'out' },
    { date: '03.11', name: '쿠팡', amount: -32000, type: 'out' },
    { date: '03.11', name: '급여입금', amount: 3500000, type: 'in' },
    { date: '03.10', name: '배달의민족', amount: -18000, type: 'out' },
    { date: '03.09', name: 'CGV', amount: -14000, type: 'out' },
    { date: '03.08', name: '네이버페이', amount: -8900, type: 'out' },
  ];

  return (
    <div className="h-full flex flex-col pb-24">
      <div className="px-6 pt-16">
        {/* Account Card */}
        <div className="bg-white border border-[var(--toss-gray-200)] rounded-3xl p-6 mb-6">
          <p className="text-sm text-[var(--toss-gray-500)] mb-1">KB국민 110-***-456789</p>
          <p className="text-2xl font-bold text-[var(--toss-gray-900)] mb-4">1,250,000원</p>
          <div className="flex gap-3">
            <button 
              onClick={() => onNavigate('transaction-tabs')}
              className="flex-1 py-2.5 bg-[var(--toss-gray-100)] rounded-xl text-sm font-medium text-[var(--toss-gray-700)]"
            >
              거래내역 보기
            </button>
            <button 
              onClick={() => onNavigate('transaction-category')}
              className="flex-1 py-2.5 bg-[var(--toss-blue)] rounded-xl text-sm font-medium text-white"
            >
              분류 수정
            </button>
          </div>
        </div>

        {/* Filter */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-[var(--toss-gray-900)]">거래 내역</h2>
          <button className="flex items-center gap-1 text-sm text-[var(--toss-gray-500)]">
            <Filter className="w-4 h-4" />
            3월
          </button>
        </div>

        {/* Transaction List */}
        <div className="space-y-3">
          {transactions.map((tx, i) => (
            <div key={i} className="flex items-center justify-between p-4 bg-white border border-[var(--toss-gray-200)] rounded-2xl">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  tx.type === 'in' ? 'bg-[var(--toss-blue-light)]' : 'bg-[var(--toss-gray-100)]'
                }`}>
                  {tx.type === 'in' ? (
                    <ArrowDownLeft className="w-5 h-5 text-[var(--toss-blue)]" />
                  ) : (
                    <ArrowUpRight className="w-5 h-5 text-[var(--toss-gray-500)]" />
                  )}
                </div>
                <div>
                  <p className="font-medium text-[var(--toss-gray-800)]">{tx.name}</p>
                  <p className="text-xs text-[var(--toss-gray-500)]">{tx.date}</p>
                </div>
              </div>
              <p className={`font-semibold ${tx.type === 'in' ? 'text-[var(--toss-blue)]' : 'text-[var(--toss-gray-900)]'}`}>
                {tx.type === 'in' ? '+' : ''}{tx.amount.toLocaleString()}원
              </p>
            </div>
          ))}
        </div>
      </div>

      <button 
        onClick={() => onNavigate('home')}
        className="fixed bottom-28 left-1/2 -translate-x-1/2 px-6 py-3 bg-[var(--toss-gray-800)] text-white rounded-full text-sm font-medium"
      >
        홈으로
      </button>
    </div>
  );
}

// 20. Transaction Tabs Screen
export function TransactionTabsScreen({ onNavigate }: ScreenProps) {
  const [activeTab, setActiveTab] = useState('card');

  const cardTransactions = [
    { name: '스타벅스 강남점', amount: -5500, category: '식비', highlight: false },
    { name: '쿠팡 온라인결제', amount: -32000, category: '생활', highlight: true },
    { name: '배달의민족', amount: -18000, category: '식비', highlight: false },
  ];

  const spendTransactions = [
    { name: 'CGV 영등포', amount: -14000, category: '여가', highlight: true },
    { name: '올리브영', amount: -45000, category: '생활', highlight: false },
    { name: 'GS25', amount: -3200, category: '식비', highlight: false },
  ];

  const transactions = activeTab === 'card' ? cardTransactions : spendTransactions;

  return (
    <div className="h-full flex flex-col pb-24">
      <div className="px-6 pt-16">
        {/* Tabs */}
        <div className="flex bg-[var(--toss-gray-100)] rounded-xl p-1 mb-6">
          <button
            onClick={() => setActiveTab('card')}
            className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'card' 
                ? 'bg-white text-[var(--toss-gray-900)] shadow-sm' 
                : 'text-[var(--toss-gray-500)]'
            }`}
          >
            카드 거래 내역
          </button>
          <button
            onClick={() => setActiveTab('spend')}
            className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'spend' 
                ? 'bg-white text-[var(--toss-gray-900)] shadow-sm' 
                : 'text-[var(--toss-gray-500)]'
            }`}
          >
            소비 내역
          </button>
        </div>

        {/* Transaction List */}
        <div className="space-y-3">
          {transactions.map((tx, i) => (
            <div 
              key={i} 
              className={`flex items-center justify-between p-4 rounded-2xl ${
                tx.highlight ? 'bg-[var(--toss-pink-light)]' : 'bg-white border border-[var(--toss-gray-200)]'
              }`}
            >
              <div>
                <p className="font-medium text-[var(--toss-gray-800)]">{tx.name}</p>
                <span className={`inline-block mt-1 text-xs px-2 py-0.5 rounded-full ${
                  tx.highlight ? 'bg-[var(--toss-pink)]/20 text-[var(--toss-pink)]' : 'bg-[var(--toss-gray-100)] text-[var(--toss-gray-600)]'
                }`}>
                  {tx.category}
                </span>
              </div>
              <p className="font-semibold text-[var(--toss-gray-900)]">
                {tx.amount.toLocaleString()}원
              </p>
            </div>
          ))}
        </div>
      </div>

      <button 
        onClick={() => onNavigate('home')}
        className="fixed bottom-28 left-1/2 -translate-x-1/2 px-6 py-3 bg-[var(--toss-gray-800)] text-white rounded-full text-sm font-medium"
      >
        홈으로
      </button>
    </div>
  );
}

// 21. Transaction Category Screen
export function TransactionCategoryScreen({ onNavigate }: ScreenProps) {
  const transactions = [
    { name: '스타벅스 강남점', amount: -5500, category: '식비', confirmed: true },
    { name: '쿠팡 온라인결제', amount: -32000, category: '생활', confirmed: false },
    { name: '배달의민족', amount: -18000, category: '식비', confirmed: true },
    { name: 'CGV 영등포', amount: -14000, category: '여가', confirmed: false },
    { name: '올리브영', amount: -45000, category: '생활', confirmed: true },
  ];

  return (
    <div className="h-full flex flex-col pb-24">
      <div className="px-6 pt-16">
        <h1 className="text-xl font-bold text-[var(--toss-gray-900)] mb-2">
          거래 분류 보정
        </h1>
        <p className="text-[var(--toss-gray-500)] mb-6">
          자동 분류가 맞는지 확인해주세요
        </p>

        {/* Transaction List with Categories */}
        <div className="space-y-3">
          {transactions.map((tx, i) => (
            <div 
              key={i} 
              className={`flex items-center justify-between p-4 rounded-2xl ${
                !tx.confirmed ? 'bg-[var(--toss-yellow-light)] border border-[var(--toss-yellow)]' : 'bg-white border border-[var(--toss-gray-200)]'
              }`}
            >
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className="font-medium text-[var(--toss-gray-800)]">{tx.name}</p>
                  {!tx.confirmed && (
                    <span className="text-xs text-[#b8860b]">확인 필요</span>
                  )}
                </div>
                <p className="text-sm text-[var(--toss-gray-500)]">{tx.amount.toLocaleString()}원</p>
              </div>
              <button className="flex items-center gap-1 px-3 py-1.5 bg-[var(--toss-gray-100)] rounded-full">
                <span className="text-sm text-[var(--toss-gray-700)]">{tx.category}</span>
                <ChevronRight className="w-4 h-4 text-[var(--toss-gray-400)]" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <button 
        onClick={() => onNavigate('home')}
        className="fixed bottom-28 left-1/2 -translate-x-1/2 px-6 py-3 bg-[var(--toss-blue)] text-white rounded-full text-sm font-medium"
      >
        분류 완료
      </button>
    </div>
  );
}
