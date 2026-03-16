import { Home, BarChart2, TrendingUp, User } from 'lucide-react';

interface TabBarProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
}

export function TabBar({ currentTab, onTabChange }: TabBarProps) {
  const tabs = [
    { id: 'home', icon: Home, label: '홈' },
    { id: 'report', icon: BarChart2, label: '리포트' },
    { id: 'securities', icon: TrendingUp, label: '증권' },
    { id: 'mypage', icon: User, label: '마이' },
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
