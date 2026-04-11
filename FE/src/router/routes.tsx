import type { RouteObject } from "react-router-dom";
import { Navigate } from "react-router-dom";
import { PATHS } from "./paths";
import DefaultLayout from "@/components/layouts/DefaultLayout";
import AuthGuard from "@/components/common/AuthGuard";

import HomePage from "@/pages/home/HomePage";
import InvestPage from "@/pages/invest/InvestPage";
import StockDetailPage from "@/pages/invest/StockDetailPage";
import MyPage from "@/pages/my/MyPage";
import LinkedAccountsPage from "@/pages/my/LinkedAccountsPage";
import SalaryInfoPage from "@/pages/my/SalaryInfoPage";
import BudgetRatioSettingPage from "@/pages/my/BudgetRatioSettingPage";
import PrimaryAccountBasePage from "@/pages/my/PrimaryAccountBasePage";
import MyCategoryManagePage from "@/pages/my/MyCategoryManagePage";
import OnboardingPage from "@/pages/onboarding/OnboardingPage";
import TransactionPage from "@/pages/transaction/TransactionPage";
import TransferPage from "@/pages/transaction/TransferPage";
import ReportPage from "@/pages/report/ReportPage";
import CardRecommendationPage from "@/pages/card/CardRecommendationPage";
import SalaryFlowSurplusPage from "@/pages/salary-flow/SalaryFlowSurplusPage";
import NotFoundPage from "@/pages/misc/NotFoundPage";

export const routes: RouteObject[] = [
  {
    path: PATHS.ROOT,
    element: (
      <AuthGuard>
        <DefaultLayout />
      </AuthGuard>
    ),
    children: [
      {
        index: true,
        element: <Navigate to={PATHS.HOME} replace />,
      },
      {
        path: PATHS.HOME,
        element: <HomePage />,
      },
      {
        path: PATHS.REPORT,
        element: <ReportPage />,
      },
      {
        path: PATHS.CARD_RECOMMENDATION,
        element: <CardRecommendationPage />,
      },
      {
        path: PATHS.SALARY_FLOW_SURPLUS,
        element: <SalaryFlowSurplusPage />,
      },
      {
        path: PATHS.INVEST,
        element: <InvestPage />,
      },
      {
        path: PATHS.STOCK_DETAIL,
        element: <StockDetailPage />,
      },
      {
        path: PATHS.MY,
        element: <MyPage />,
      },
      {
        path: PATHS.MY_ACCOUNTS,
        element: <LinkedAccountsPage />,
      },
      {
        path: PATHS.MY_SALARY,
        element: <SalaryInfoPage />,
      },
      {
        path: PATHS.MY_BUDGET_RATIO,
        element: <BudgetRatioSettingPage />,
      },
      {
        path: PATHS.MY_PRIMARY_ACCOUNT,
        element: <PrimaryAccountBasePage />,
      },
      {
        path: PATHS.MY_CATEGORIES,
        element: <MyCategoryManagePage />,
      },
      {
        path: PATHS.TRANSACTION,
        element: <TransactionPage />,
      },
      {
        path: PATHS.TRANSFER,
        element: <TransferPage />,
      },
      {
        path: "*",
        element: <NotFoundPage />,
      },
    ],
  },
  {
    path: PATHS.ONBOARDING,
    element: <OnboardingPage />,
  },
];
