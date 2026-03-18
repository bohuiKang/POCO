import type { RouteObject } from "react-router-dom";
import { PATHS } from "./paths";
import DefaultLayout from "@/components/layouts/DefaultLayout";
import HomePage from "@/pages/home/HomePage";
import InvestPage from "@/pages/invest/InvestPage";
import AssetDashboardPage from "@/pages/asset/AssetDashboardPage";
import MyPage from "@/pages/my/MyPage";
import LoginPage from "@/pages/auth/LoginPage";
import NotFoundPage from "@/pages/misc/NotFoundPage";
import OnboardingPage from "@/pages/onboarding/OnboardingPage";
import BudgetSetupPage from "@/pages/budget/BudgetSetupPage";
import TransactionPage from "@/pages/transaction/TransactionPage";
import ReportPage from "@/pages/report/ReportPage";

import CardRecommendationPage from "@/pages/card/CardRecommendationPage";

export const routes: RouteObject[] = [
  {
    element: <DefaultLayout />,
    children: [
      {
        path: PATHS.HOME,
        element: <HomePage />,
      },
      {
        path: PATHS.REPORT,
        element: <ReportPage />,
      },
      {
        path: PATHS.INVEST,
        element: <InvestPage />,
      },
      {
        path: PATHS.ASSET,
        element: <AssetDashboardPage />,
      },
      {
        path: PATHS.MY,
        element: <MyPage />,
      },
    ],
  },
  {
    path: PATHS.LOGIN,
    element: <LoginPage />,
  },
  {
    path: PATHS.ONBOARDING,
    element: <OnboardingPage />,
  },
  {
    path: PATHS.BUDGET_SETUP,
    element: <BudgetSetupPage />,
  },
  {
    path: `${PATHS.TRANSACTION}/:id`,
    element: <TransactionPage />,
  },
  {
    path: PATHS.CARD_RECOMMENDATION,
    element: <CardRecommendationPage />,
  },
  {
    path: "*",
    element: <NotFoundPage />,
  },
];
