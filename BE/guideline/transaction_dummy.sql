-- ==============================================================================
-- 📊 외부 금융사(bank_ledger) 원장 거래 내역 더미 데이터 (30건)
-- 목적: 마이데이터 연동 또는 배치 스케줄러로 poco_core로 이관하는 파이프라인 테스트
-- 작성자: Antigravity AI
-- 기존에 등록된 card_id(9999) 및 account_id(9999) 기준
-- ==============================================================================

-- 1. 안전하게 기존 테스트 데이터 초기화
DELETE FROM bank_ledger.card_transactions WHERE card_transaction_id >= 990000;
DELETE FROM bank_ledger.account_transactions WHERE account_transaction_id >= 990000;

-- 2. 카드 결제 내역 25건 (bank_ledger.card_transactions)
INSERT INTO bank_ledger.card_transactions (
    card_transaction_id, card_id, transaction_unique_no, 
    category_name, merchant_name, 
    transaction_date, transaction_time, transaction_balance, 
    card_status, bill_statements_yn, bill_statements_status
) VALUES 
    (990001, 9999, 'CTX990001', '카페/베이커리', '스타벅스 강남역점', CURRENT_DATE - 1, '08:30:00', 4500.00, 'APPROVED', false, 'UNBILLED'),
    (990002, 9999, 'CTX990002', '외식', '맘스터치 역삼점', CURRENT_DATE - 1, '12:15:00', 15000.00, 'APPROVED', false, 'UNBILLED'),
    (990003, 9999, 'CTX990003', '편의점/마트', 'CU 강남제일점', CURRENT_DATE - 1, '15:20:00', 3000.00, 'APPROVED', false, 'UNBILLED'),
    (990004, 9999, 'CTX990004', '교통', '카카오T 택시', CURRENT_DATE - 2, '23:10:00', 12000.00, 'APPROVED', false, 'UNBILLED'),
    (990005, 9999, 'CTX990005', '배달앱', '배달의민족', CURRENT_DATE - 2, '20:05:00', 21000.00, 'APPROVED', false, 'UNBILLED'),
    
    (990006, 9999, 'CTX990006', '의료/건강', '튼튼내과의원', CURRENT_DATE - 3, '09:00:00', 5000.00, 'APPROVED', false, 'UNBILLED'),
    (990007, 9999, 'CTX990007', '의료/건강', '온누리약국', CURRENT_DATE - 3, '09:15:00', 3800.00, 'APPROVED', false, 'UNBILLED'),
    (990008, 9999, 'CTX990008', '교통', '주식회사 티머니', CURRENT_DATE - 4, '02:00:00', 55000.00, 'APPROVED', false, 'UNBILLED'),
    (990009, 9999, 'CTX990009', '외식', '롯데리아 선릉점', CURRENT_DATE - 4, '13:00:00', 18000.00, 'APPROVED', false, 'UNBILLED'),
    (990010, 9999, 'CTX990010', '온라인쇼핑', '쿠팡(로켓페이)', CURRENT_DATE - 5, '22:45:00', 35000.00, 'APPROVED', false, 'UNBILLED'),
    
    (990011, 9999, 'CTX990011', '뷰티/미용', '올리브영 강남스타점', CURRENT_DATE - 6, '18:30:00', 45000.00, 'APPROVED', false, 'UNBILLED'),
    (990012, 9999, 'CTX990012', '배달앱', '신전떡볶이', CURRENT_DATE - 6, '19:20:00', 28000.00, 'APPROVED', false, 'UNBILLED'),
    (990013, 9999, 'CTX990013', '외식', '순남시래기', CURRENT_DATE - 7, '12:00:00', 8500.00, 'APPROVED', false, 'UNBILLED'),
    (990014, 9999, 'CTX990014', '편의점/마트', '이마트 역삼점', CURRENT_DATE - 9, '20:10:00', 55000.00, 'APPROVED', false, 'UNBILLED'),
    (990015, 9999, 'CTX990015', '외식', '버거킹 강남점', CURRENT_DATE - 10, '12:30:00', 9500.00, 'APPROVED', false, 'UNBILLED'),
    
    (990016, 9999, 'CTX990016', '카페/베이커리', '스타벅스 선릉역점', CURRENT_DATE - 11, '13:10:00', 4500.00, 'APPROVED', false, 'UNBILLED'),
    (990017, 9999, 'CTX990017', '카페/베이커리', '투썸플레이스', CURRENT_DATE - 13, '15:20:00', 8000.00, 'APPROVED', false, 'UNBILLED'),
    (990018, 9999, 'CTX990018', '도서/취미', '교보문고 강남점', CURRENT_DATE - 14, '14:00:00', 21000.00, 'APPROVED', false, 'UNBILLED'),
    (990019, 9999, 'CTX990019', '외식', '백종원의 롤링파스타', CURRENT_DATE - 15, '12:00:00', 15000.00, 'APPROVED', false, 'UNBILLED'),
    (990020, 9999, 'CTX990020', '쇼핑', '다이소 강남역점', CURRENT_DATE - 17, '19:30:00', 5000.00, 'APPROVED', false, 'UNBILLED'),
    
    (990021, 9999, 'CTX990021', '외식', '써브웨이', CURRENT_DATE - 18, '18:20:00', 8500.00, 'APPROVED', false, 'UNBILLED'),
    (990022, 9999, 'CTX990022', '문화/예술', 'CGV 강남', CURRENT_DATE - 19, '20:00:00', 18000.00, 'APPROVED', false, 'UNBILLED'),
    (990023, 9999, 'CTX990023', '배달앱', '요기요', CURRENT_DATE - 25, '11:50:00', 12000.00, 'APPROVED', false, 'UNBILLED'),
    (990024, 9999, 'CTX990024', '카페/베이커리', '이디야커피', CURRENT_DATE - 28, '08:45:00', 4500.00, 'APPROVED', false, 'UNBILLED'),
    (990025, 9999, 'CTX990025', '쇼핑', '나이키 강남', CURRENT_DATE - 29, '17:00:00', 80000.00, 'APPROVED', false, 'UNBILLED')
ON CONFLICT (card_id, transaction_unique_no) DO NOTHING;

-- 3. 계좌 이체, 입금/출금 등 (bank_ledger.account_transactions)
INSERT INTO bank_ledger.account_transactions (
    account_transaction_id, account_id, transaction_unique_no, 
    transaction_date, transaction_time, 
    transaction_type, transaction_type_name, transaction_account_no, 
    transaction_balance, transaction_after_balance, 
    transaction_summary, transaction_memo
) VALUES 
    -- 계좌 이체 지출
    (990001, 9999, 'ATX990001', CURRENT_DATE - 9, '10:00:00', 'WITHDRAWAL', '자동이체출금', 'SKT-999-888', 52000.00, 1450000.00, 'SKT 통신요금', '휴대폰요금 자동결제'),
    (990002, 9999, 'ATX990002', CURRENT_DATE - 12, '10:00:00', 'WITHDRAWAL', '자동이체출금', 'KB-111-222', 50000.00, 1400000.00, 'KB손해보험', '실손보험'),
    (990003, 9999, 'ATX990003', CURRENT_DATE - 22, '10:00:00', 'WITHDRAWAL', '자동이체출금', 'NFLX-333-444', 25000.00, 1375000.00, '넷플릭스', 'OTT 구독료'),
    (990004, 9999, 'ATX990004', CURRENT_DATE - 3, '18:00:00', 'TRANSFER', '계좌이체출금', '110-333-555555', 100000.00, 1275000.00, '김친구', '저녁 더치페이'),
    
    -- 급여 입금
    (990005, 9999, 'ATX990005', CURRENT_DATE - 25, '09:00:00', 'DEPOSIT', '타행입금', '020-111-222222', 3000000.00, 4275000.00, '주식회사(회사명)', '3월 급여')
ON CONFLICT (account_id, transaction_unique_no) DO NOTHING;

-- 완료!
