import { createBrowserRouter, Navigate } from 'react-router-dom';
import { PATHS } from './paths';
import { OnboardingPage } from '@/pages/onboarding/OnboardingPage';

// 임시 페이지 컴포넌트 (나중에 실제 컴포넌트로 교체)
const DummyPage = ({ name }: { name: string }) => (
  <div className="p-8">
    <h1 className="text-2xl font-bold">{name} Page</h1>
    <p className="mt-2 text-muted-foreground">이곳은 {name} 도메인의 메인 페이지입니다.</p>
  </div>
);

export const router = createBrowserRouter([
  {
    path: PATHS.SPLASH,
    element: <DummyPage name="Splash" />,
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
    path: PATHS.HOME,
    element: <DummyPage name="Home" />,
  },
  {
    path: '/asset',
    element: <DummyPage name="Asset" />,
  },
  {
    path: '*',
    element: <Navigate to={PATHS.HOME} replace />,
  },
]);
