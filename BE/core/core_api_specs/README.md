# 코어 서버 프론트엔드 API 명세 인덱스

총 API 문서 수: 74

| 번호 | 제목 | Method | URL | 파일 |
| :--- | :--- | :--- | :--- | :--- |
| 1 | 본인 확인 요청 생성 | POST | `/api/v1/identity-verifications` | `001_post_identity_verifications.md` |
| 2 | 본인 확인 상태 조회 | GET | `/api/v1/identity-verifications/{identityVerificationId}` | `002_get_identity_verifications_by_id.md` |
| 3 | 1원 송금 인증 요청 생성 | POST | `/api/v1/bank-account-verifications` | `003_post_bank_account_verifications.md` |
| 4 | 1원 송금 인증 값 제출 | PATCH | `/api/v1/bank-account-verifications/{bankAccountVerificationId}` | `004_patch_bank_account_verifications_by_id.md` |
| 5 | 1원 송금 인증 상태 조회 | GET | `/api/v1/bank-account-verifications/{bankAccountVerificationId}` | `005_get_bank_account_verifications_by_id.md` |
| 6 | 사용자 생성 | POST | `/api/v1/users` | `006_post_users.md` |
| 7 | 사용자 기본 정보 조회 | GET | `/api/v1/users/{userId}` | `007_get_users_by_id.md` |
| 8 | 사용자 기본 정보 수정 | PATCH | `/api/v1/users/{userId}` | `008_patch_users_by_id.md` |
| 9 | 인증서 발급 | POST | `/api/v1/users/{userId}/certificates` | `009_post_users_certificates.md` |
| 10 | 인증서 목록 조회 | GET | `/api/v1/users/{userId}/certificates` | `010_get_users_certificates.md` |
| 11 | 로그인 세션 생성 | POST | `/api/v1/sessions` | `011_post_sessions.md` |
| 12 | 세션 상태 조회 | GET | `/api/v1/sessions/{sessionId}` | `012_get_sessions_by_id.md` |
| 13 | 세션 종료 | DELETE | `/api/v1/sessions/{sessionId}` | `013_delete_sessions_by_id.md` |
| 14 | 온보딩 진행 상태 조회 | GET | `/api/v1/users/{userId}/onboarding-status` | `014_get_users_onboarding_status.md` |
| 15 | 동의 항목 목록 조회 | GET | `/api/v1/consent-types` | `015_get_consent_types.md` |
| 16 | 사용자 동의 현황 조회 | GET | `/api/v1/users/{userId}/consents` | `016_get_users_consents.md` |
| 17 | 사용자 동의 상태 저장 | PUT | `/api/v1/users/{userId}/consents/{consentType}` | `017_put_users_consents_by_type.md` |
| 18 | 연동 가능한 금융기관 목록 조회 | GET | `/api/v1/financial-institutions` | `018_get_financial_institutions.md` |
| 19 | 마이데이터 연동 생성 | POST | `/api/v1/mydata-connections` | `019_post_mydata_connections.md` |
| 20 | 마이데이터 연동 상태 조회 | GET | `/api/v1/mydata-connections/{mydataConnectionId}` | `020_get_mydata_connections_by_id.md` |
| 21 | 마이데이터 연동 정보 갱신 | PATCH | `/api/v1/mydata-connections/{mydataConnectionId}` | `021_patch_mydata_connections_by_id.md` |
| 22 | 사용자 마이데이터 연동 목록 조회 | GET | `/api/v1/users/{userId}/mydata-connections` | `022_get_users_mydata_connections.md` |
| 23 | 홈 대시보드 요약 조회 | GET | `/api/v1/users/{userId}/dashboard-summaries` | `023_get_users_dashboard_summaries.md` |
| 24 | 사용자 계좌 목록 조회 | GET | `/api/v1/users/{userId}/accounts` | `024_get_users_accounts.md` |
| 25 | 계좌 상세 조회 | GET | `/api/v1/accounts/{accountId}` | `025_get_accounts_by_id.md` |
| 26 | 사용자 카드 목록 조회 | GET | `/api/v1/users/{userId}/cards` | `026_get_users_cards.md` |
| 27 | 카드 상세 조회 | GET | `/api/v1/cards/{cardId}` | `027_get_cards_by_id.md` |
| 28 | 계좌 거래내역 조회 | GET | `/api/v1/accounts/{accountId}/transactions` | `028_get_accounts_transactions.md` |
| 29 | 카드 거래내역 조회 | GET | `/api/v1/cards/{cardId}/transactions` | `029_get_cards_transactions.md` |
| 30 | 통합 거래내역 조회 | GET | `/api/v1/users/{userId}/transactions` | `030_get_users_transactions.md` |
| 31 | 거래 상세 조회 | GET | `/api/v1/transactions/{transactionId}` | `031_get_transactions_by_id.md` |
| 32 | 거래 분류 카테고리 목록 조회 | GET | `/api/v1/transaction-categories` | `032_get_transaction_categories.md` |
| 33 | 거래 분류 카테고리 상세 조회 | GET | `/api/v1/transaction-categories/{transactionCategoryId}` | `033_get_transaction_categories_by_id.md` |
| 34 | 거래 분류 수정 요청 생성 | POST | `/api/v1/transaction-category-corrections` | `034_post_transaction_category_corrections.md` |
| 35 | 거래 분류 수정 요청 조회 | GET | `/api/v1/transaction-category-corrections/{transactionCategoryCorrectionId}` | `035_get_transaction_category_corrections_by_id.md` |
| 36 | 월 예산 조회 | GET | `/api/v1/users/{userId}/budgets` | `036_get_users_budgets.md` |
| 37 | 월 예산 전체 저장 | PUT | `/api/v1/users/{userId}/budgets/{yearMonth}` | `037_put_users_budgets_by_month.md` |
| 38 | 월 예산 항목 조회 | GET | `/api/v1/users/{userId}/budgets/{yearMonth}/budget-items` | `038_get_users_budget_items_by_month.md` |
| 39 | 예산 항목 부분 수정 | PATCH | `/api/v1/users/{userId}/budgets/{yearMonth}/budget-items/{budgetItemId}` | `039_patch_users_budget_items_by_id.md` |
| 40 | 예산 추천안 생성 | POST | `/api/v1/budget-recommendations` | `040_post_budget_recommendations.md` |
| 41 | 예산 추천안 상세 조회 | GET | `/api/v1/budget-recommendations/{budgetRecommendationId}` | `041_get_budget_recommendations_by_id.md` |
| 42 | 사용자 예산 추천안 목록 조회 | GET | `/api/v1/users/{userId}/budget-recommendations` | `042_get_users_budget_recommendations.md` |
| 43 | 예산 비교 조회 | GET | `/api/v1/users/{userId}/budget-comparisons` | `043_get_users_budget_comparisons.md` |
| 44 | 예산 상태 요약 조회 | GET | `/api/v1/users/{userId}/budget-status-summaries` | `044_get_users_budget_status_summaries.md` |
| 45 | 예산 재조정안 목록 조회 | GET | `/api/v1/users/{userId}/budget-adjustments` | `045_get_users_budget_adjustments.md` |
| 46 | 예산 재조정안 생성 | POST | `/api/v1/budget-adjustments` | `046_post_budget_adjustments.md` |
| 47 | 예산 재조정안 상세 조회 | GET | `/api/v1/budget-adjustments/{budgetAdjustmentId}` | `047_get_budget_adjustments_by_id.md` |
| 48 | 예산 재조정안 상태 변경 | PATCH | `/api/v1/budget-adjustments/{budgetAdjustmentId}` | `048_patch_budget_adjustments_by_id.md` |
| 49 | 리포트 목록 조회 | GET | `/api/v1/users/{userId}/reports` | `049_get_users_reports.md` |
| 50 | 리포트 상세 조회 | GET | `/api/v1/reports/{reportId}` | `050_get_reports_by_id.md` |
| 51 | 리포트 구성 항목 조회 | GET | `/api/v1/reports/{reportId}/report-items` | `051_get_reports_report_items.md` |
| 52 | 알림 목록 조회 | GET | `/api/v1/users/{userId}/notifications` | `052_get_users_notifications.md` |
| 53 | 알림 상세 조회 | GET | `/api/v1/notifications/{notificationId}` | `053_get_notifications_by_id.md` |
| 54 | 알림 상태 변경 | PATCH | `/api/v1/notifications/{notificationId}` | `054_patch_notifications_by_id.md` |
| 55 | 사용자 카드 추천 목록 조회 | GET | `/api/v1/users/{userId}/card-recommendations` | `055_get_users_card_recommendations.md` |
| 56 | 카드 추천 상세 조회 | GET | `/api/v1/card-recommendations/{cardRecommendationId}` | `056_get_card_recommendations_by_id.md` |
| 57 | 카드 상품 목록 조회 | GET | `/api/v1/card-products` | `057_get_card_products.md` |
| 58 | 카드 상품 상세 조회 | GET | `/api/v1/card-products/{cardProductId}` | `058_get_card_products_by_id.md` |
| 59 | 카드 혜택 목록 조회 | GET | `/api/v1/card-products/{cardProductId}/benefits` | `059_get_card_products_benefits.md` |
| 60 | 사용자 증권 계좌 연동 상태 조회 | GET | `/api/v1/users/{userId}/investment-account-connections` | `060_get_users_investment_account_connections.md` |
| 61 | 증권 계좌 연동 생성 | POST | `/api/v1/investment-account-connections` | `061_post_investment_account_connections.md` |
| 62 | 증권 계좌 연동 상세 조회 | GET | `/api/v1/investment-account-connections/{investmentAccountConnectionId}` | `062_get_investment_account_connections_by_id.md` |
| 63 | 증권 계좌 연동 정보 갱신 | PATCH | `/api/v1/investment-account-connections/{investmentAccountConnectionId}` | `063_patch_investment_account_connections_by_id.md` |
| 64 | 사용자 증권 계좌 목록 조회 | GET | `/api/v1/users/{userId}/investment-accounts` | `064_get_users_investment_accounts.md` |
| 65 | 증권 계좌 상세 조회 | GET | `/api/v1/investment-accounts/{investmentAccountId}` | `065_get_investment_accounts_by_id.md` |
| 66 | ETF 상품 목록 조회 | GET | `/api/v1/etf-products` | `066_get_etf_products.md` |
| 67 | ETF 상품 상세 조회 | GET | `/api/v1/etf-products/{etfProductId}` | `067_get_etf_products_by_id.md` |
| 68 | ETF 가격 이력 조회 | GET | `/api/v1/etf-products/{etfProductId}/prices` | `068_get_etf_products_prices.md` |
| 69 | 보유 종목 조회 | GET | `/api/v1/investment-accounts/{investmentAccountId}/holdings` | `069_get_investment_accounts_holdings.md` |
| 70 | 증권 계좌 주문 내역 조회 | GET | `/api/v1/investment-accounts/{investmentAccountId}/investment-orders` | `070_get_investment_accounts_investment_orders.md` |
| 71 | 가상 투자 주문 생성 | POST | `/api/v1/investment-orders` | `071_post_investment_orders.md` |
| 72 | 가상 투자 주문 상세 조회 | GET | `/api/v1/investment-orders/{investmentOrderId}` | `072_get_investment_orders_by_id.md` |
| 73 | 메인 카테고리 목록 조회 | GET | `/api/v1/main-categories` | `073_get_main_categories.md` |
| 74 | 서브 카테고리 목록 조회 | GET | `/api/v1/main-categories/{mainCategoryId}/sub-categories` | `074_get_main_categories_sub_categories.md` |