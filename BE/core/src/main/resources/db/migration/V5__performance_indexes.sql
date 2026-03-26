-- ============================================================
-- V5: 성능 개선을 위한 인덱스 추가
-- ============================================================

-- 1. 트랜잭션 존재 확인 + 배치 조회 가속
--    syncAccountTransactions: WHERE account_id = ? 배치 조회
--    existsByFinTransactionId: WHERE fin_transaction_id = ?
CREATE INDEX IF NOT EXISTS idx_transactions_account_fin
  ON poco_core.transactions (account_id, fin_transaction_id);

-- 2. dashboard-summaries: calculateSpentAmount 핵심 쿼리 커버링 인덱스
--    WHERE user_id = ? AND transaction_at BETWEEN ? AND ?
--    + main_category_id, is_reflected_in_spending 포함 (집계 쿼리 가속)
CREATE INDEX IF NOT EXISTS idx_transactions_user_date_category
  ON poco_core.transactions (user_id, transaction_at, main_category_id, is_reflected_in_spending);

-- 3. 카드 거래 중복 체크 가속
--    syncCardTransactions: WHERE fin_card_transaction_id = ?
CREATE INDEX IF NOT EXISTS idx_card_transactions_fin_id
  ON bank_integration.card_transactions (fin_card_transaction_id);
