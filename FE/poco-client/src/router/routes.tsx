import { createBrowserRouter, Navigate } from 'react-router-dom';
import { PATHS } from './paths';
import { OnboardingPage } from '@/pages/onboarding/OnboardingPage';
import SplashPage from '@/pages/splash/SplashPage';
import PrivateRoute from './PrivateRoute';
import DefaultLayout from '@/components/layouts/DefaultLayout';
import HomePage from '@/pages/home/HomePage';
import ReportPage from '@/pages/report/ReportPage';
import TransactionPage from '@/pages/transaction/TransactionPage';
import NotificationPage from '@/pages/notification/NotificationPage';
import AccountDetailPage from '@/pages/account/AccountDetailPage';
import InvestPage from '@/pages/invest/InvestPage';
import StockDashboardPage from '@/pages/invest/StockDashboardPage';
import MyPage from '@/pages/my/MyPage';
import CardRecommendationPage from '@/pages/card/CardRecommendationPage';


// 임시 페이지 컴포넌트 (미구현 도메인)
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
    element: <SplashPage />,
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
  {
    element: <PrivateRoute />,
    children: [
      {
        element: <DefaultLayout />,
        children: [
          { path: PATHS.HOME,                element: <HomePage /> },
          { path: PATHS.ASSET.ROOT,          element: <DummyPage name="Asset" /> },
          { path: PATHS.BUDGET,              element: <DummyPage name="Budget" /> },
          { path: PATHS.REPORT,              element: <ReportPage /> },
          { path: PATHS.INVEST.ROOT,         element: <InvestPage /> },
          { path: PATHS.MY,                  element: <MyPage /> },
          { path: PATHS.TRANSACTION,         element: <TransactionPage /> },
          { path: PATHS.ACCOUNT.DETAIL(':id'), element: <AccountDetailPage /> },
          { path: PATHS.NOTIFICATION,        element: <NotificationPage /> },
          { path: PATHS.CARD_RECOMMENDATION, element: <CardRecommendationPage /> },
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
