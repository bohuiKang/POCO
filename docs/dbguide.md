# POCO 프로젝트 DB 설계 가이드

이 문서는 POCO(포코) 프로젝트의 전체 데이터베이스 스키마와 테이블 관계를 파악하기 위한 가이드라인입니다. 
AI Agent는 백엔드 코드를 수정하거나 쿼리를 작성할 때 이 문서를 참조하여 DB 구조를 파악해야 합니다.

## 📌 스키마 구조
POCO 프로젝트는 다중 스키마 구조를 사용하며, 크게 5가지 주요 도메인으로 나뉩니다.

1. **`poco_core`**: 핵심 서비스 (사용자, 예산, 거래, 계좌, 알림, 리포트 등)
2. **`analytics`**: 데이터 분석 및 통계 결과 (AI 관련)
3. **`bank_integration`**: 마이데이터 연동 및 카드사 연동 정보
4. **`bank_ledger`**: 실제 은행 원장 정보
5. **`invest`**: 투자 및 ETF 관련 데이터

---

## 1. `poco_core` 스키마 (핵심 코어 서비스)
가장 중심이 되는 스키마로 사용자 권한, 예산, 기본 계좌 설정, 사용자 리포트 등을 관리합니다.

![POCO Core Schema Diagram](./postgres%20-%20poco%20-%20poco_core.png)

### 주요 테이블 및 관계
- `users`: 핵심 사용자 테이블 (`user_id` PK)
- `budgets`: 사용자별 카테고리별 목표 예산 내역
- `budget_recommendations` & `budget_recommendation_items`: AI 예산 추천 마스터/디테일
- `budget_adjustments` & `budget_adjustment_items`: AI 예산 재조정 마스터/디테일
- `budget_distribution_proposals` & `budget_distribution_proposal_items`: 월급 기반 계좌 분배 제안
- `transactions`: 거래 내역
- `main_categories`, `sub_categories`: 대분류/소분류 카테고리 마스터 테이블
- `poco_accounts`: 사용자 소유의 포코 계좌 (은행 원장 계좌와 매핑)
- `reports`, `report_items`: 사용자별 AI 소비 리포트
- `notifications`: 앱 내부 푸시 알림

---

## 2. `analytics` 스키마 (데이터 분석)
사용자의 과거 지출 통계 및 AI 피처 데이터를 적재하는 스키마입니다.

![Analytics Schema Diagram](./postgres%20-%20poco%20-%20analytics.png)

### 주요 테이블
- `user_spending_features`: AI 모델 입력을 위한 전처리 완료된 유저 특징 속성 데이터
- `user_monthly_budget_status`: 월별/카테고리별 예산 소진 상태 통계
- `user_monthly_category_spending`: 월간 카테고리별 지출 통계
- `user_weekly_budget_status`, `user_weekly_category_spending`: 주간 통계 정보

---

## 3. `bank_integration` 스키마 (마이데이터)
외부 금융기관(은행, 카드사 등)과 연동된 연결 정보 및 인증 정보를 관리합니다.

![Bank Integration Schema Diagram](./postgres%20-%20poco%20-%20bank_integration.png)

### 주요 테이블
- `financial_institutions`: 연동 대상 금융기관 마스터 (은행/카드사 코드)
- `my_data_connections`: 사용자별 마이데이터 연동 인증 상태 저장
- `card_products`, `card_product_benefits`: 신용/체크카드 상품 및 혜택 조회 마스터 데이터
- `card_recommendations`: 사용자별 추천 카드 데이터

---

## 4. `bank_ledger` 스키마 (은행 원장)
실제 각 은행의 원장(Ledger) 역할을 하는 스키마로, 잔액 증명 및 실제 거래의 출처가 됩니다.

![Bank Ledger Schema Diagram](./postgres%20-%20poco%20-%20bank_ledger.png)

### 주요 테이블
- 핵심 거래의 무결성을 유지하므로, 비즈니스 로직에서 직접 수정하기보다 `FinTransferClient` 등 외부 클라이언트 호출 형태로 접근합니다.

---

## 5. `invest` 스키마 (투자/비상금)
ETF 투자, 비상금 파킹통장, 투자 보유 종목 등을 관리하는 스키마입니다.

![Invest Schema Diagram](./postgres%20-%20poco%20-%20invest.png)

### 주요 테이블
- `investment_users`: 투자 서비스 이용 유저 (`poco_core.users`와 1:1 매핑)
- `investment_accounts`: 투자용 계좌 정보
- `investment_holdings`: 현재 보유 중인 투자 종목(ETF 등) 수량 및 평단가
- `etf_products`, `etf_price_history`: ETF 상품 정보 및 과거 가격 이력
- `investment_orders`: 투자 매수/매도 주문 내역

---

## 💡 개발 및 가이드라인
1. **의존성 방향**: 코어 도메인 로직은 가급적 `poco_core` 스키마 내부에서 해결하고, 타 스키마는 Repository나 Feign/HttpClient로 연동합니다.
2. **외래키 (Foreign Key) 주의**: 서로 다른 스키마 간의 조인은 JPA 상 연관관계 맵핑(`@ManyToOne`, `@OneToMany`)이 불가능할 수 있습니다. 스키마를 넘나드는 데이터는 `userId`나 식별자(ID) 값 자체만 필드(`Long` 등)로 들고 참조하는 것이 안전합니다.
3. **스키마 지정**: 엔티티 클래스 작성 시 `@Table(schema = "poco_core")` 처럼 해당 엔티티가 속한 스키마를 반드시 명시해야 합니다.
