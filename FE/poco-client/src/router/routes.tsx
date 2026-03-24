import { createBrowserRouter, Navigate } from 'react-router-dom';
import { PATHS } from './paths';
import { OnboardingPage } from '@/pages/onboarding/OnboardingPage';
import PrivateRoute from './PrivateRoute';
import DefaultLayout from '@/components/layouts/DefaultLayout';
import InvestPage from '@/pages/invest/InvestPage';
import StockDashboardPage from '@/pages/invest/StockDashboardPage';
import ReportPage from '@/pages/report/ReportPage';
import MyPage from '@/pages/my/MyPage';

// 임시 페이지 컴포넌트 (나중에 실제 컴포넌트로 교체)
const DummyPage = ({ name }: { name: string }) => (
  <div className="p-8">
    <h1 className="text-2xl font-bold">{name} Page</h1>
    <p className="mt-2 text-muted-foreground">이곳은 {name} 도메인의 메인 페이지입니다.</p>
  </div>
);

export const router = createBrowserRouter([
  // 공개 라우트 (인증 불필요)
  {
    path: PATHS.SPLASH,
    element: <Navigate to={PATHS.ONBOARDING} replace />,
  },
  {
    path: PATHS.AUTH.LOGIN,
    element: <DummyPage name="Login" />,
  },
  {
    path: PATHS.ONBOARDING,
    element: <OnboardingPage />,
  },
  {
    path: `${PATHS.INVEST.ROOT}/:stockCode`,
    element: <StockDashboardPage />,
  },

  // 보호 라우트 (인증 필요)
  // PrivateRoute → DefaultLayout → 각 페이지
  // DefaultLayout이 경로에 따라 BottomNav 자동 표시/숨김
  {
    element: <PrivateRoute />,
    children: [
      {
        element: <DefaultLayout />,
        children: [
          { path: PATHS.HOME, element: <DummyPage name="Home" /> },
          { path: PATHS.ASSET.ROOT, element: <DummyPage name="Asset" /> },
          { path: PATHS.BUDGET, element: <DummyPage name="Budget" /> },
          { path: PATHS.REPORT, element: <ReportPage /> },
          { path: PATHS.INVEST.ROOT, element: <InvestPage /> },
          { path: PATHS.MY, element: <MyPage /> },
        ],
      },
    ],
  },

  // 매칭 없는 경로 → 온보딩으로
  {
    path: '*',
    element: <Navigate to={PATHS.ONBOARDING} replace />,
  },
]);
