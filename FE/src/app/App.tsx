import { useState } from 'react';
import { MobileFrame } from '@/shared/components/MobileFrame';
import type { Screen } from '@/shared/lib/store';

// Onboarding Screens
import {
  WelcomeScreen,
  ProfileInputScreen,
  PinSetupScreen,
  TermsAgreementScreen,
  AccountSelectionScreen,
  AuthMethodScreen,
  AuthConfirmScreen,
  LoadingScreen,
  AdditionalInfo1Screen,
  AdditionalInfo2Screen,
  MyDataCompleteScreen,
} from '@/features/onboarding';

// Budget Setup Screens
import {
  BudgetInputScreen,
  BudgetRecommendationScreen,
  CategoryRatioScreen,
  BudgetEditScreen,
  PeerComparisonScreen,
} from '@/features/budget';

// Home & Transaction Screens
import {
  HomeScreen,
  TransactionDetailScreen,
  TransactionTabsScreen,
  TransactionCategoryScreen,
} from '@/features/home';

// Report Screens
import {
  ReportScreen,
  ReportDetailScreen,
  NextBudgetSuggestionScreen,
  BudgetAdjustmentReasonScreen,
  AdjustedBudgetScreen,
} from '@/features/report';

// Card & Securities Screens
import {
  CardRecommendationIntroScreen,
  CardRecommendationResultScreen,
  CardDetailSheetScreen,
  BudgetAlertModalScreen,
  HomeHighlightedScreen,
  BudgetReallocationScreen,
  BudgetComparisonScreen,
  SecuritiesEmptyScreen,
  SecuritiesInput1Screen,
  SecuritiesInput2Screen,
  SecuritiesCompleteScreen,
  SecuritiesListScreen,
  ETFRecommendationScreen,
  ETFDetailScreen,
} from '@/features/securities';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('welcome');

  const handleNavigate = (screen: Screen) => {
    setCurrentScreen(screen);
  };

  const renderScreen = () => {
    switch (currentScreen) {
      // Onboarding (1-11)
      case 'welcome':
        return <WelcomeScreen onNavigate={handleNavigate} />;
      case 'profile-input':
        return <ProfileInputScreen onNavigate={handleNavigate} />;
      case 'pin-setup':
        return <PinSetupScreen onNavigate={handleNavigate} />;
      case 'terms-agreement':
        return <TermsAgreementScreen onNavigate={handleNavigate} />;
      case 'account-selection':
        return <AccountSelectionScreen onNavigate={handleNavigate} />;
      case 'auth-method':
        return <AuthMethodScreen onNavigate={handleNavigate} />;
      case 'auth-confirm':
        return <AuthConfirmScreen onNavigate={handleNavigate} />;
      case 'loading':
        return <LoadingScreen onNavigate={handleNavigate} />;
      case 'additional-info-1':
        return <AdditionalInfo1Screen onNavigate={handleNavigate} />;
      case 'additional-info-2':
        return <AdditionalInfo2Screen onNavigate={handleNavigate} />;
      case 'mydata-complete':
        return <MyDataCompleteScreen onNavigate={handleNavigate} />;

      // Budget Setup (12-16)
      case 'budget-input':
        return <BudgetInputScreen onNavigate={handleNavigate} />;
      case 'budget-recommendation':
        return <BudgetRecommendationScreen onNavigate={handleNavigate} />;
      case 'category-ratio':
        return <CategoryRatioScreen onNavigate={handleNavigate} />;
      case 'budget-edit':
        return <BudgetEditScreen onNavigate={handleNavigate} />;
      case 'peer-comparison':
        return <PeerComparisonScreen onNavigate={handleNavigate} />;

      // Main Home & Transactions (17-21)
      case 'home':
        return <HomeScreen onNavigate={handleNavigate} />;
      case 'transaction-detail':
        return <TransactionDetailScreen onNavigate={handleNavigate} />;
      case 'transaction-tabs':
        return <TransactionTabsScreen onNavigate={handleNavigate} />;
      case 'transaction-category':
        return <TransactionCategoryScreen onNavigate={handleNavigate} />;

      // Reports (22-26)
      case 'report':
        return <ReportScreen onNavigate={handleNavigate} />;
      case 'report-detail':
        return <ReportDetailScreen onNavigate={handleNavigate} />;
      case 'next-budget-suggestion':
        return <NextBudgetSuggestionScreen onNavigate={handleNavigate} />;
      case 'budget-adjustment-reason':
        return <BudgetAdjustmentReasonScreen onNavigate={handleNavigate} />;
      case 'adjusted-budget':
        return <AdjustedBudgetScreen onNavigate={handleNavigate} />;

      // Card Recommendation (27-29)
      case 'card-recommendation-intro':
        return <CardRecommendationIntroScreen onNavigate={handleNavigate} />;
      case 'card-recommendation-result':
        return <CardRecommendationResultScreen onNavigate={handleNavigate} />;
      case 'card-detail-sheet':
        return <CardDetailSheetScreen onNavigate={handleNavigate} />;

      // Budget Alert (30-33)
      case 'budget-alert-modal':
        return <BudgetAlertModalScreen onNavigate={handleNavigate} />;
      case 'home-highlighted':
        return <HomeHighlightedScreen onNavigate={handleNavigate} />;
      case 'budget-reallocation':
        return <BudgetReallocationScreen onNavigate={handleNavigate} />;
      case 'budget-comparison':
        return <BudgetComparisonScreen onNavigate={handleNavigate} />;

      // Securities (34-40)
      case 'securities-empty':
        return <SecuritiesEmptyScreen onNavigate={handleNavigate} />;
      case 'securities-input-1':
        return <SecuritiesInput1Screen onNavigate={handleNavigate} />;
      case 'securities-input-2':
        return <SecuritiesInput2Screen onNavigate={handleNavigate} />;
      case 'securities-complete':
        return <SecuritiesCompleteScreen onNavigate={handleNavigate} />;
      case 'securities-list':
        return <SecuritiesListScreen onNavigate={handleNavigate} />;
      case 'etf-recommendation':
        return <ETFRecommendationScreen onNavigate={handleNavigate} />;
      case 'etf-detail':
        return <ETFDetailScreen onNavigate={handleNavigate} />;

      default:
        return <WelcomeScreen onNavigate={handleNavigate} />;
    }
  };

  return (
    <MobileFrame>
      {renderScreen()}
    </MobileFrame>
  );
}
