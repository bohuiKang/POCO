import { Outlet, useLocation } from 'react-router-dom';
import BottomNav from '@/components/common/BottomNav';
import { PATHS } from '@/router/paths';

/**
 * 메인 탭 레이아웃 — 430px 중앙 정렬 + 하단 BottomNav
 * 메인 탭(홈/리포트/증권/MY)에서만 BottomNav를 표시하고,
 * 서브 페이지에서는 숨깁니다.
 */
export default function DefaultLayout() {
  const location = useLocation();

  const mainTabs = [PATHS.HOME, PATHS.REPORT, PATHS.INVEST.ROOT, PATHS.MY];
  const isMainTab = mainTabs.includes(location.pathname as (typeof mainTabs)[number]);

  return (
    <div className="min-h-dvh bg-background font-sans antialiased">
      {/* 앱 셸: 430px 고정 및 중앙 정렬 */}
      <div className="relative mx-auto flex min-h-dvh w-full max-w-[430px] flex-col bg-card shadow-[0_0_40px_rgba(95,134,232,0.08)]">
        {/* 메인 콘텐츠 */}
        <main
          className={`flex-1 w-full ${
            isMainTab ? 'pb-[calc(72px+env(safe-area-inset-bottom))]' : 'pb-0'
          }`}
        >
          <Outlet />
        </main>

        {/* 하단 탭 바 (메인 탭에서만) */}
        {isMainTab && <BottomNav />}
      </div>
    </div>
  );
}
