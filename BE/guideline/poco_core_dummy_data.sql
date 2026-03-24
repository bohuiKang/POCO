-- ==============================================================================
-- 📊 poco_core 대시보드 및 서비스 동작 확인용 종합 더미 데이터
-- ==============================================================================
-- 주의: DBGUIDE.md 설계 상 poco_core 테이블(users, transactions)이 
-- 외부 금융사 원장인 bank_ledger 테이블(users, cards)을 참조하도록 외래키(FK)가 
-- 강력하게 걸려 있습니다. 이 때문에 하나로 합쳐서 실행해야 에러가 안납니다!

-- ==============================================================================
-- [1단계] 외부 금융사(bank_ledger) 원장 데이터 선행 적재
-- ==============================================================================
INSERT INTO bank_ledger.users (user_id, phone_number, name, status)
VALUES (9999, '010-9999-8888', '포코테스터', 'ACTIVE')
ON CONFLICT (user_id) DO UPDATE SET phone_number = '010-9999-8888';

INSERT INTO bank_ledger.accounts (
    account_id, user_id, bank_code, bank_name, account_no, account_name, 
    account_type_code, account_type_name, account_created_date, 
    daily_transfer_limit, one_time_transfer_limit, account_balance, currency, status
) VALUES (
    9999, 9999, '088', '신한은행', '110-999-888777', '내 텅장', 
    '01', '입출금자유통장', CURRENT_DATE - INTERVAL '1 year', 
    5000000.00, 1000000.00, 1500000.00, 'KRW', 'ACTIVE'
) ON CONFLICT (account_id) DO NOTHING;

INSERT INTO bank_ledger.card_products (
    card_product_id, card_issuer_code, card_issuer_name, card_name, 
    card_type_code, card_type_name, baseline_performance, max_benefit_limit, status
) VALUES (
    9999, '01', '신한카드', '신한카드 Deep Dream', 
    '01', '신용카드', 300000.00, 50000.00, 'ACTIVE'
) ON CONFLICT (card_product_id) DO NOTHING;

INSERT INTO bank_ledger.cards (
    card_id, user_id, linked_account_id, card_product_id, 
    card_no, cvc_hash, card_expiry_date, status
) VALUES (
    9999, 9999, 9999, 9999, 
    '5321-9999-8888-7777', '1A2B3C4D5E6F7G8H', CURRENT_DATE + INTERVAL '3 years', 'ACTIVE'
) ON CONFLICT (card_id) DO NOTHING;


-- ==============================================================================
-- [1.5단계] 내부 서비스(poco_core) 인증서 발급
-- ==============================================================================
-- my-data-connections API 호출 시 인증서 PIN 검증을 위한 더미 인증서 발급
-- PIN: '123456' 의 bcrypt 해시값 (Python bcrypt로 생성된 임의 해시)
INSERT INTO poco_core.certificates (
    id, user_id, pin_hash, certificate_status, issued_at
) VALUES (
    9999, 9999, '$2b$12$Nq/Vw6yUvS0dKp.2z0vBxu8N0H7mK9A4sNZy4h2bI/q.H4Jq4Rj8W', 'ISSUED', CURRENT_TIMESTAMP
) ON CONFLICT (id) DO NOTHING;


-- ==============================================================================
-- [2단계] 내부 서비스(poco_core) 데이터 적재 (FK 의존성 해결 완료)
-- ==============================================================================

-- 1. 메인/서브 카테고리 등록
INSERT INTO poco_core.main_categories (main_category_id, category_name) VALUES
    (991, '식비'),
    (992, '의료/건강'),
    (993, '교통')
ON CONFLICT (main_category_id) DO UPDATE SET category_name = EXCLUDED.category_name;

INSERT INTO poco_core.sub_categories (sub_category_id, main_category_id, category_name) VALUES
    (991, 991, '패스트푸드'),
    (992, 991, '카페'),
    (993, 991, '배달'),
    (994, 992, '병원'),
    (995, 993, '택시')
ON CONFLICT (sub_category_id) DO UPDATE SET category_name = EXCLUDED.category_name, main_category_id = EXCLUDED.main_category_id;

-- 2. 서비스 유저 등록 (bank_ledger.users의 user_id = 9999 반드시 참조!)
-- User.java 엔티티의 identity_verification_id 필수 조건 반영
INSERT INTO poco_core.users (
    user_id, name, phone_number, bank_user_id, identity_verification_id, salary_amount, salary_day, onboarding_status, status
) VALUES (
    9999, '포코유저', '010-9999-8888', 9999, 9999, 3000000.00, 25, 'COMPLETED', 'ACTIVE'
) ON CONFLICT (user_id) DO UPDATE SET phone_number = '010-9999-8888';

-- 3. 서비스 계좌 등록
INSERT INTO poco_core.accounts (
    account_id, user_id, bank_name, account_name, is_primary, is_salary_account, status
) VALUES (
    9999, 9999, '신한은행', '내 주거래통장', true, true, 'ACTIVE'
) ON CONFLICT (account_id) DO NOTHING;

-- 4. 처리된 결제 내역
INSERT INTO poco_core.transactions (
    transaction_id, user_id, account_id, card_id, 
    transaction_at, transaction_amount, transaction_kind, 
    merchant_name, transaction_summary, transaction_memo, 
    main_category_id, sub_category_id, is_reflected_in_spending, event_status
) VALUES 
    (99991, 9999, 9999, 9999, CURRENT_TIMESTAMP, 8500.00, 'CHECK_CARD', '버거킹 강남점', '점심 식사', '너무 맛있는 햄버거', 991, 991, true, 'NORMAL'),
    (99992, 9999, 9999, 9999, CURRENT_TIMESTAMP - INTERVAL '2 hours', 4500.00, 'CHECK_CARD', '스타벅스 선릉역점', '커피', '오후의 아아', 991, 992, true, 'NORMAL'),
    (99993, 9999, 9999, 9999, CURRENT_TIMESTAMP - INTERVAL '1 day', 21000.00, 'CHECK_CARD', '배달의민족_결제', '야식', '치킨콜라', 991, 993, true, 'NORMAL'),
    (99994, 9999, 9999, 9999, CURRENT_TIMESTAMP - INTERVAL '2 days', 5000.00, 'CHECK_CARD', '튼튼내과의원', '진료비', '감기약 처방', 992, 994, true, 'NORMAL'),
    (99995, 9999, 9999, 9999, CURRENT_TIMESTAMP - INTERVAL '3 days', 12000.00, 'CHECK_CARD', '카카오T_택시', '택시비', '늦어서 택시탔음', 993, 995, true, 'NORMAL')
ON CONFLICT (transaction_id) DO NOTHING;

-- 5. 이번 달 예산 내역
INSERT INTO poco_core.budgets (
    budget_id, user_id, year_month, budget_year_month, main_category_id, target_amount
) VALUES 
    (9991, 9999, TO_CHAR(CURRENT_DATE, 'YYYYMM'), TO_CHAR(CURRENT_DATE, 'YYYYMM'), 991, 500000.00),
    (9992, 9999, TO_CHAR(CURRENT_DATE, 'YYYYMM'), TO_CHAR(CURRENT_DATE, 'YYYYMM'), 992, 100000.00),
    (9993, 9999, TO_CHAR(CURRENT_DATE, 'YYYYMM'), TO_CHAR(CURRENT_DATE, 'YYYYMM'), 993, 100000.00)
ON CONFLICT (budget_id) DO NOTHING;
