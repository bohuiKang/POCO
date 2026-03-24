import { Link, useLocation } from 'react-router-dom';
import { Home, PieChart, TrendingUp, User } from 'lucide-react';
import { PATHS } from '@/router/paths';

/**
 * 갤럭시 스타일 하단 탭 바
 * - fixed 포지션, max-w-[430px] 중앙 정렬
 * - safe-area-inset-bottom 대응 (노치/홈바 기기)
 */
export default function BottomNav() {
  const location = useLocation();

  const navItems = [
    { name: '홈', path: PATHS.HOME, icon: Home },
    { name: '리포트', path: PATHS.REPORT, icon: PieChart },
    { name: '증권', path: PATHS.INVEST.ROOT, icon: TrendingUp },
    { name: 'MY', path: PATHS.MY, icon: User },
  ];

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 flex justify-center pointer-events-none">
      <div className="w-full max-w-[430px] pointer-events-auto">
        <div className="border-t border-border bg-white/85 backdrop-blur-xl supports-[backdrop-filter]:bg-white/70 shadow-[0_-4px_12px_rgba(0,0,0,0.03)]">
          <div
            className="flex items-center justify-around px-2 pt-1.5"
            style={{ paddingBottom: 'calc(8px + env(safe-area-inset-bottom))' }}
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.path === PATHS.HOME
                  ? location.pathname === item.path
                  : location.pathname.startsWith(item.path);

              return (
                <Link
                  key={item.name}
                  to={item.path}
                  className={`flex min-h-[52px] w-[72px] flex-col items-center justify-center gap-1 rounded-2xl transition-all duration-200 active:scale-90 ${
                    isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <Icon className={`h-6 w-6 transition-transform ${isActive ? 'scale-110' : ''}`} />
                  <span
                    className={`text-[11px] font-bold leading-none ${
                      isActive ? 'text-primary' : 'text-muted-foreground'
                    }`}
                  >
                    {item.name}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
}
