**1. 진입 및 요청 (Trigger)**

- **API**: `GET /api/v1/dashboard`
- **Flow**: `DashboardController` → `DashboardService`

---

**2. 금융 데이터 동기화 (Sync)**

- **Internal Call**: `MyDataSyncService.syncUserData(bankUserId)`
- **External API (Simulated)**: `GET /fin/accounts/{id}/transactions` 또는 `GET /fin/cards/{id}/transactions` 호출하여 증분 데이터 수집.

---

**3. 데이터 처리 및 파사드 위임 (Processing)**

- 수집된 raw 데이터는 DTO에 담겨 다음 파사드 메서드 호출:
    - **계좌**: `AccountCommandFacade.saveTransaction(TransactionSyncDto)`
    - **카드**: `CardCommandFacade.saveCardTransaction(CardTransactionSyncDto)`

---

**4. 분류 및 실사용자 매핑 (Classification)**

- **Call**: `TransactionClassificationService.classify(categoryName, bankUserId, targetAccountNo)`
- **로직 1 (내 계좌 식별)**: `AccountRepository.existsByBankUserIdAndAccountNo()` 대조 → 일치 시 **지출 제외** 처리.
- **로직 2 (하드매핑)**: `sub_category_priority_mappings` 테이블 참조하여 소비 유형 확정.

---

**5. 영속화 및 집계 (Persistence & Aggregation)**

- **Save**: `TransactionRepository.save(Transaction)` (분석용 통합 테이블)
- **Return**: `DashboardService`가 최종 가공된 데이터를 `DashboardResponse`로 반환하여 대시보드 구성.