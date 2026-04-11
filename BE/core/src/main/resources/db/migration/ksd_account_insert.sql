-- 한국예탁결제원 결제 계좌 INSERT
-- ETF 매수 시 출금 대상, 매도 시 입금 대상
-- fin DB의 bank_ledger.accounts 테이블에 직접 실행

INSERT INTO bank_ledger.accounts (
    user_id,
    bank_code,
    bank_name,
    account_no,
    account_name,
    account_type_code,
    account_type_name,
    account_created_date,
    daily_transfer_limit,
    one_time_transfer_limit,
    account_balance,
    currency,
    status
) VALUES (
    1,                      -- 시스템 유저 (user_id=1 또는 실제 시스템 계정 ID로 변경)
    '238',                  -- 미래에셋증권 bank_code
    '미래에셋증권',
    '55000000001',          -- 한국예탁결제원 계좌번호
    '한국예탁결제원',
    'S',                    -- 증권 계좌 타입
    '종합증권계좌',
    CURRENT_DATE,
    999999999999.00,        -- 이체 한도 무제한
    999999999999.00,
    999999999999.00,        -- 잔액 충분히 (매도 시 입금 처리 가능)
    'KRW',
    'ACTIVE'
)
ON CONFLICT (account_no) DO NOTHING;   -- 중복 실행 방지
