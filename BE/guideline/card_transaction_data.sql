-- ==============================================================================
-- 💳 마이데이터 연동 (MyDataSyncService) 테스트용 더미 데이터
-- ==============================================================================
-- 이 파일은 bank_ledger (가상 외부 금융사) 스키마에 더미 데이터를 적재합니다.
-- core 서버의 MyDataSyncService가 이 데이터를 fin(금융 허브) 서버로부터 긁어가게 됩니다.

-- 1. 가상 유저 생성 (bank_ledger.users)
-- 혹시 이미 존재하는 전화번호/ID 충돌 방지를 위해 임의의 높은 아이디와 번호 사용
INSERT INTO bank_ledger.users (user_id, phone_number, name, status)
VALUES (9999, '010-9999-8888', '포코테스터', 'ACTIVE')
ON CONFLICT (user_id) DO UPDATE SET phone_number = '010-9999-8888';

-- 2. 가상 계좌 생성 (bank_ledger.accounts)
INSERT INTO bank_ledger.accounts (
    account_id, user_id, bank_code, bank_name, account_no, account_name, 
    account_type_code, account_type_name, account_created_date, 
    daily_transfer_limit, one_time_transfer_limit, account_balance, currency, status
) VALUES (
    9999, 9999, '088', '신한은행', '110-999-888777', '내 텅장', 
    '01', '입출금자유통장', CURRENT_DATE - INTERVAL '1 year', 
    5000000.00, 1000000.00, 1500000.00, 'KRW', 'ACTIVE'
) ON CONFLICT (account_id) DO NOTHING;

-- 3. 가상 카드 상품 생성 (bank_ledger.card_products)
INSERT INTO bank_ledger.card_products (
    card_product_id, card_issuer_code, card_issuer_name, card_name, 
    card_type_code, card_type_name, baseline_performance, max_benefit_limit, status
) VALUES (
    9999, '01', '신한카드', '신한카드 Deep Dream', 
    '01', '신용카드', 300000.00, 50000.00, 'ACTIVE'
) ON CONFLICT (card_product_id) DO NOTHING;

-- 4. 유저가 발급받은 실제 카드 생성 (bank_ledger.cards)
INSERT INTO bank_ledger.cards (
    card_id, user_id, linked_account_id, card_product_id, 
    card_no, cvc_hash, card_expiry_date, status
) VALUES (
    9999, 9999, 9999, 9999, 
    '5321-9999-8888-7777', '1A2B3C4D5E6F7G8H', CURRENT_DATE + INTERVAL '3 years', 'ACTIVE'
) ON CONFLICT (card_id) DO NOTHING;

-- 5. 결제처(가맹점) 데이터 생성 (bank_ledger.merchants)
INSERT INTO bank_ledger.merchants (merchant_id, category_id, merchant_name, status) VALUES 
    (501, 7, '버거킹 강남점', 'ACTIVE'),
    (502, 2, '스타벅스 선릉역점', 'ACTIVE'),
    (503, 3, '배달의민족_결제', 'ACTIVE'),
    (504, 35, '튼튼내과의원', 'ACTIVE'),
    (505, 16, '카카오T_택시', 'ACTIVE')
ON CONFLICT (merchant_id) DO NOTHING;

-- 6. 가상 카드 거래 결제 내역 (bank_ledger.card_transactions)
-- MyDataSyncService가 긁어갈 알짜 데이터들입니다.
INSERT INTO bank_ledger.card_transactions (
    card_id, transaction_unique_no, category_id, category_name, 
    merchant_id, merchant_name, transaction_date, transaction_time, 
    transaction_balance, card_status, bill_statements_yn, bill_statements_status
) VALUES 
    (9999, 'TX-20260322-0001', 7, '패스트푸드', 501, '버거킹 강남점', CURRENT_DATE, '12:30:00', 8500.00, 'APPROVED', false, 'UNBILLED'),
    (9999, 'TX-20260322-0002', 2, '카페', 502, '스타벅스 선릉역점', CURRENT_DATE, '13:15:00', 4500.00, 'APPROVED', false, 'UNBILLED'),
    (9999, 'TX-20260322-0003', 3, '배달', 503, '배달의민족_결제', CURRENT_DATE, '19:45:00', 21000.00, 'APPROVED', false, 'UNBILLED'),
    (9999, 'TX-20260320-0004', 35, '병원', 504, '튼튼내과의원', CURRENT_DATE - INTERVAL '2 days', '10:00:00', 5000.00, 'APPROVED', true, 'UNBILLED'),
    (9999, 'TX-20260319-0005', 16, '택시', 505, '카카오T_택시', CURRENT_DATE - INTERVAL '3 days', '08:30:00', 12000.00, 'APPROVED', true, 'UNBILLED')
ON CONFLICT (card_id, transaction_unique_no) DO NOTHING;
