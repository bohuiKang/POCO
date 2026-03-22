BEGIN;

DROP SCHEMA IF EXISTS outbox CASCADE;
DROP SCHEMA IF EXISTS analytics CASCADE;
DROP SCHEMA IF EXISTS invest CASCADE;
DROP SCHEMA IF EXISTS poco_core CASCADE;
DROP SCHEMA IF EXISTS bank_integration CASCADE;
DROP SCHEMA IF EXISTS bank_ledger CASCADE;

CREATE SCHEMA IF NOT EXISTS bank_ledger;
CREATE SCHEMA IF NOT EXISTS bank_integration;
CREATE SCHEMA IF NOT EXISTS poco_core;
CREATE SCHEMA IF NOT EXISTS invest;
CREATE SCHEMA IF NOT EXISTS analytics;
CREATE SCHEMA IF NOT EXISTS outbox;

-- =============================
-- bank_ledger
-- =============================

CREATE TABLE IF NOT EXISTS bank_ledger.users (
    user_id BIGSERIAL PRIMARY KEY,
    phone_number VARCHAR(20) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS bank_ledger.accounts (
    account_id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    bank_code VARCHAR(20) NOT NULL,
    bank_name VARCHAR(100) NOT NULL,
    account_no VARCHAR(50) NOT NULL UNIQUE,
    account_name VARCHAR(100) NOT NULL,
    account_type_code VARCHAR(30) NOT NULL,
    account_type_name VARCHAR(100) NOT NULL,
    account_created_date DATE NOT NULL,
    account_expiry_date DATE,
    daily_transfer_limit NUMERIC(15,2) NOT NULL DEFAULT 0 CHECK (daily_transfer_limit >= 0),
    one_time_transfer_limit NUMERIC(15,2) NOT NULL DEFAULT 0 CHECK (one_time_transfer_limit >= 0),
    account_balance NUMERIC(15,2) NOT NULL DEFAULT 0 CHECK (account_balance >= 0),
    last_transaction_date DATE,
    currency VARCHAR(10) NOT NULL DEFAULT 'KRW',
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_bank_accounts_user FOREIGN KEY (user_id)
        REFERENCES bank_ledger.users(user_id)
);

CREATE INDEX IF NOT EXISTS idx_bank_accounts_user_id ON bank_ledger.accounts(user_id);
CREATE INDEX IF NOT EXISTS idx_bank_accounts_bank_code ON bank_ledger.accounts(bank_code);

CREATE TABLE IF NOT EXISTS bank_ledger.account_transactions (
    account_transaction_id BIGSERIAL PRIMARY KEY,
    account_id BIGINT NOT NULL,
    transaction_unique_no VARCHAR(100) NOT NULL,
    transaction_date DATE NOT NULL,
    transaction_time TIME NOT NULL,
    transaction_type VARCHAR(30) NOT NULL,
    transaction_type_name VARCHAR(100) NOT NULL,
    transaction_account_no VARCHAR(50),
    transaction_balance NUMERIC(15,2) NOT NULL CHECK (transaction_balance >= 0),
    transaction_after_balance NUMERIC(15,2) NOT NULL CHECK (transaction_after_balance >= 0),
    transaction_summary VARCHAR(255),
    transaction_memo VARCHAR(255),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_bank_account_transactions_account FOREIGN KEY (account_id)
        REFERENCES bank_ledger.accounts(account_id),
    CONSTRAINT uq_bank_account_transactions UNIQUE (account_id, transaction_unique_no)
);

CREATE INDEX IF NOT EXISTS idx_bank_account_tx_account_id ON bank_ledger.account_transactions(account_id);
CREATE INDEX IF NOT EXISTS idx_bank_account_tx_date_time ON bank_ledger.account_transactions(transaction_date, transaction_time);

CREATE TABLE IF NOT EXISTS bank_ledger.categories (
    category_id BIGSERIAL PRIMARY KEY,
    category_name VARCHAR(100) NOT NULL UNIQUE,
    category_description TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS bank_ledger.card_products (
    card_product_id BIGSERIAL PRIMARY KEY,
    card_issuer_code VARCHAR(30) NOT NULL,
    card_issuer_name VARCHAR(100) NOT NULL,
    card_name VARCHAR(150) NOT NULL,
    card_type_code VARCHAR(30) NOT NULL,
    card_type_name VARCHAR(100) NOT NULL,
    baseline_performance NUMERIC(15,2) NOT NULL DEFAULT 0 CHECK (baseline_performance >= 0),
    max_benefit_limit NUMERIC(15,2) NOT NULL DEFAULT 0 CHECK (max_benefit_limit >= 0),
    card_description TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_bank_card_products_issuer ON bank_ledger.card_products(card_issuer_code);

CREATE TABLE IF NOT EXISTS bank_ledger.card_product_benefits (
    card_product_benefit_id BIGSERIAL PRIMARY KEY,
    card_product_id BIGINT NOT NULL,
    benefit_name VARCHAR(150) NOT NULL,
    benefit_category_name VARCHAR(100) NOT NULL,
    discount_rate NUMERIC(5,2) NOT NULL CHECK (discount_rate >= 0 AND discount_rate <= 100),
    benefit_limit_amount NUMERIC(15,2) NOT NULL DEFAULT 0 CHECK (benefit_limit_amount >= 0),
    condition_text TEXT,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_bank_card_product_benefits_product FOREIGN KEY (card_product_id)
        REFERENCES bank_ledger.card_products(card_product_id)
        ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_bank_card_product_benefits_product_id ON bank_ledger.card_product_benefits(card_product_id);

CREATE TABLE IF NOT EXISTS bank_ledger.merchants (
    merchant_id BIGSERIAL PRIMARY KEY,
    category_id BIGINT NOT NULL,
    merchant_name VARCHAR(150) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_bank_merchants_category FOREIGN KEY (category_id)
        REFERENCES bank_ledger.categories(category_id)
);

CREATE INDEX IF NOT EXISTS idx_bank_merchants_category_id ON bank_ledger.merchants(category_id);
CREATE INDEX IF NOT EXISTS idx_bank_merchants_name ON bank_ledger.merchants(merchant_name);

CREATE TABLE IF NOT EXISTS bank_ledger.cards (
    card_id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    linked_account_id BIGINT NOT NULL,
    card_product_id BIGINT NOT NULL,
    card_no VARCHAR(50) NOT NULL UNIQUE,
    cvc_hash VARCHAR(255) NOT NULL,
    card_expiry_date DATE NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE')),
    issued_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_bank_cards_user FOREIGN KEY (user_id)
        REFERENCES bank_ledger.users(user_id),
    CONSTRAINT fk_bank_cards_linked_account FOREIGN KEY (linked_account_id)
        REFERENCES bank_ledger.accounts(account_id),
    CONSTRAINT fk_bank_cards_product FOREIGN KEY (card_product_id)
        REFERENCES bank_ledger.card_products(card_product_id)
);

CREATE INDEX IF NOT EXISTS idx_bank_cards_user_id ON bank_ledger.cards(user_id);
CREATE INDEX IF NOT EXISTS idx_bank_cards_linked_account_id ON bank_ledger.cards(linked_account_id);
CREATE INDEX IF NOT EXISTS idx_bank_cards_product_id ON bank_ledger.cards(card_product_id);

CREATE TABLE IF NOT EXISTS bank_ledger.card_transactions (
    card_transaction_id BIGSERIAL PRIMARY KEY,
    card_id BIGINT NOT NULL,
    transaction_unique_no VARCHAR(100) NOT NULL,
    category_id BIGINT,
    category_name VARCHAR(100),
    merchant_id BIGINT,
    merchant_name VARCHAR(150),
    transaction_date DATE NOT NULL,
    transaction_time TIME NOT NULL,
    transaction_balance NUMERIC(15,2) NOT NULL CHECK (transaction_balance >= 0),
    card_status VARCHAR(30) NOT NULL,
    bill_statements_yn BOOLEAN,
    bill_statements_status VARCHAR(30),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_bank_card_transactions_card FOREIGN KEY (card_id)
        REFERENCES bank_ledger.cards(card_id),
    CONSTRAINT fk_bank_card_transactions_category FOREIGN KEY (category_id)
        REFERENCES bank_ledger.categories(category_id),
    CONSTRAINT fk_bank_card_transactions_merchant FOREIGN KEY (merchant_id)
        REFERENCES bank_ledger.merchants(merchant_id),
    CONSTRAINT uq_bank_card_transactions UNIQUE (card_id, transaction_unique_no)
);

CREATE INDEX IF NOT EXISTS idx_bank_card_tx_card_id ON bank_ledger.card_transactions(card_id);
CREATE INDEX IF NOT EXISTS idx_bank_card_tx_date_time ON bank_ledger.card_transactions(transaction_date, transaction_time);
CREATE INDEX IF NOT EXISTS idx_bank_card_tx_merchant_id ON bank_ledger.card_transactions(merchant_id);

-- =============================================
-- bank_ledger (샌드박스 전용 추가 테이블)
-- =============================================

-- 1원 송금 인증 (샌드박스 전용)
CREATE TABLE IF NOT EXISTS bank_ledger.account_auths (
    account_auth_id       BIGSERIAL PRIMARY KEY,
    user_id               BIGINT       NOT NULL,
    account_no            VARCHAR(50)  NOT NULL,
    auth_text             VARCHAR(20)  NOT NULL,
    auth_code             VARCHAR(4)   NOT NULL,
    transaction_unique_no VARCHAR(100) NOT NULL,
    status                VARCHAR(30)  NOT NULL DEFAULT 'PENDING'
        CHECK (status IN ('PENDING', 'VERIFIED', 'FAILED')),
    expires_at            TIMESTAMPTZ  NOT NULL,
    verified_at           TIMESTAMPTZ,
    created_at            TIMESTAMPTZ  NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_bank_account_auths_user FOREIGN KEY (user_id)
        REFERENCES bank_ledger.users(user_id)
);

CREATE INDEX IF NOT EXISTS idx_bank_account_auths_user_id ON bank_ledger.account_auths(user_id);

-- 카드 결제 이력 (샌드박스 전용 - 결제/취소 상태 관리)
CREATE TABLE IF NOT EXISTS bank_ledger.card_payments (
    card_payment_id     BIGSERIAL PRIMARY KEY,
    card_transaction_id BIGINT      NOT NULL,    -- 승인 원거래 (card_transactions.card_transaction_id)
    cancellation_tx_id  BIGINT,                  -- 취소 거래 (card_transactions.card_transaction_id)
    status              VARCHAR(30) NOT NULL DEFAULT 'APPROVED'
        CHECK (status IN ('APPROVED', 'CANCELLED')),
    cancelled_at        TIMESTAMPTZ,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_bank_card_payments_tx FOREIGN KEY (card_transaction_id)
        REFERENCES bank_ledger.card_transactions(card_transaction_id)
);

CREATE INDEX IF NOT EXISTS idx_bank_card_payments_tx ON bank_ledger.card_payments(card_transaction_id);

-- =============================
-- bank_integration
-- =============================

CREATE TABLE IF NOT EXISTS bank_integration.user_certificates (
    user_certificate_id BIGSERIAL PRIMARY KEY,
    bank_user_id BIGINT NOT NULL UNIQUE,
    certificate_pin_hash VARCHAR(255) NOT NULL,
    certificate_status VARCHAR(30) NOT NULL DEFAULT 'ISSUED'
        CHECK (certificate_status IN ('ISSUED', 'REVOKED', 'EXPIRED')),
    issued_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    last_authenticated_at TIMESTAMPTZ,
    expired_at TIMESTAMPTZ,
    revoked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_bank_certificates_user FOREIGN KEY (bank_user_id)
        REFERENCES bank_ledger.users(user_id)
);

CREATE TABLE IF NOT EXISTS bank_integration.identity_verifications (
    identity_verification_id BIGSERIAL PRIMARY KEY,
    bank_user_id BIGINT NOT NULL,
    verification_type VARCHAR(30) NOT NULL
        CHECK (verification_type IN ('PHONE_NAME', 'ONE_WON_TRANSFER')),
    verification_status VARCHAR(30) NOT NULL DEFAULT 'PENDING'
        CHECK (verification_status IN ('PENDING', 'VERIFIED', 'FAILED', 'EXPIRED')),
    requested_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    verified_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_identity_verifications_user FOREIGN KEY (bank_user_id)
        REFERENCES bank_ledger.users(user_id)
);

CREATE INDEX IF NOT EXISTS idx_identity_verifications_user_id
    ON bank_integration.identity_verifications(bank_user_id, verification_type);

CREATE TABLE IF NOT EXISTS bank_integration.mydata_connections (
    mydata_connection_id BIGSERIAL PRIMARY KEY,
    bank_user_id BIGINT NOT NULL UNIQUE,
    connection_status VARCHAR(30) NOT NULL DEFAULT 'CONNECTED'
        CHECK (connection_status IN ('CONNECTED', 'DISCONNECTED', 'REVOKED')),
    connected_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    revoked_at TIMESTAMPTZ,
    last_synced_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_bank_mydata_connections_user FOREIGN KEY (bank_user_id)
        REFERENCES bank_ledger.users(user_id)
);

CREATE TABLE IF NOT EXISTS bank_integration.openbanking_registrations (
    openbanking_registration_id BIGSERIAL PRIMARY KEY,
    bank_user_id BIGINT NOT NULL,
    account_id BIGINT NOT NULL,
    registration_status VARCHAR(30) NOT NULL DEFAULT 'REGISTERED'
        CHECK (registration_status IN ('REGISTERED', 'REVOKED')),
    registered_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    revoked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_bank_openbanking_registrations_user FOREIGN KEY (bank_user_id)
        REFERENCES bank_ledger.users(user_id),
    CONSTRAINT fk_bank_openbanking_registrations_account FOREIGN KEY (account_id)
        REFERENCES bank_ledger.accounts(account_id),
    CONSTRAINT uq_bank_openbanking_user_account UNIQUE (bank_user_id, account_id)
);

CREATE INDEX IF NOT EXISTS idx_bank_openbanking_account_id
    ON bank_integration.openbanking_registrations(account_id);

-- =============================
-- poco_core
-- =============================

CREATE TABLE IF NOT EXISTS poco_core.users (
    user_id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    phone_number VARCHAR(20) NOT NULL UNIQUE,
    bank_user_id BIGINT UNIQUE,
    salary_amount NUMERIC(15,2) CHECK (salary_amount >= 0),
    salary_day SMALLINT CHECK (salary_day BETWEEN 1 AND 31),
    onboarding_status VARCHAR(30) NOT NULL DEFAULT 'PENDING'
        CHECK (onboarding_status IN ('PENDING', 'CERTIFICATE_ISSUED', 'MYDATA_CONNECTED', 'COMPLETED')),
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE'
        CHECK (status IN ('ACTIVE', 'INACTIVE')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_poco_users_bank_user FOREIGN KEY (bank_user_id)
        REFERENCES bank_ledger.users(user_id)
);

CREATE TABLE IF NOT EXISTS poco_core.trusted_browsers (
    trusted_browser_id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    browser_token_hash VARCHAR(255) NOT NULL UNIQUE,
    browser_label VARCHAR(100),
    status VARCHAR(30) NOT NULL DEFAULT 'TRUSTED'
        CHECK (status IN ('TRUSTED', 'REVOKED')),
    first_verified_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    last_authenticated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    revoked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_poco_trusted_browsers_user FOREIGN KEY (user_id)
        REFERENCES poco_core.users(user_id)
);

CREATE INDEX IF NOT EXISTS idx_poco_trusted_browsers_user_id
    ON poco_core.trusted_browsers(user_id, status);

CREATE TABLE IF NOT EXISTS poco_core.user_consents (
    user_consent_id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    consent_type VARCHAR(50) NOT NULL,
    agreed BOOLEAN NOT NULL DEFAULT FALSE,
    agreed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_poco_consents_user FOREIGN KEY (user_id)
        REFERENCES poco_core.users(user_id),
    CONSTRAINT uq_poco_user_consent UNIQUE (user_id, consent_type)
);

CREATE INDEX IF NOT EXISTS idx_poco_user_consents_user_id
    ON poco_core.user_consents(user_id);

CREATE TABLE IF NOT EXISTS poco_core.main_categories (
    main_category_id BIGSERIAL PRIMARY KEY,
    category_name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS poco_core.sub_categories (
    sub_category_id BIGSERIAL PRIMARY KEY,
    category_name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS poco_core.sub_category_priority_mappings (
    sub_category_priority_mapping_id BIGSERIAL PRIMARY KEY,
    sub_category_id BIGINT NOT NULL,
    priority_no SMALLINT NOT NULL CHECK (priority_no BETWEEN 1 AND 3),
    mapping_type VARCHAR(30) NOT NULL
        CHECK (mapping_type IN ('MAIN_CATEGORY', 'SPECIAL_RULE')),
    main_category_id BIGINT,
    special_rule_code VARCHAR(100),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_sub_category_priority_mappings_sub_category FOREIGN KEY (sub_category_id)
        REFERENCES poco_core.sub_categories(sub_category_id)
        ON DELETE CASCADE,
    CONSTRAINT fk_sub_category_priority_mappings_main_category FOREIGN KEY (main_category_id)
        REFERENCES poco_core.main_categories(main_category_id),
    CONSTRAINT uq_sub_category_priority_mappings UNIQUE (sub_category_id, priority_no),
    CONSTRAINT ck_sub_category_priority_mappings_target CHECK (
        (mapping_type = 'MAIN_CATEGORY' AND main_category_id IS NOT NULL AND special_rule_code IS NULL)
        OR
        (mapping_type = 'SPECIAL_RULE' AND main_category_id IS NULL AND special_rule_code IS NOT NULL)
    )
);

CREATE INDEX IF NOT EXISTS idx_poco_sub_category_priority_mappings_sub_category_id
    ON poco_core.sub_category_priority_mappings(sub_category_id);
CREATE INDEX IF NOT EXISTS idx_poco_sub_category_priority_mappings_main_category_id
    ON poco_core.sub_category_priority_mappings(main_category_id);

CREATE TABLE IF NOT EXISTS poco_core.accounts (
    account_id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    bank_name VARCHAR(100) NOT NULL,
    account_name VARCHAR(100) NOT NULL,
    is_primary BOOLEAN NOT NULL DEFAULT FALSE,
    is_salary_account BOOLEAN NOT NULL DEFAULT FALSE,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE'
        CHECK (status IN ('ACTIVE', 'INACTIVE')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_poco_accounts_user FOREIGN KEY (user_id)
        REFERENCES poco_core.users(user_id)
);

CREATE INDEX IF NOT EXISTS idx_poco_accounts_user_id ON poco_core.accounts(user_id);

CREATE TABLE IF NOT EXISTS poco_core.transactions (
    transaction_id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    account_id BIGINT,
    card_id BIGINT,
    transaction_at TIMESTAMPTZ NOT NULL,
    transaction_amount NUMERIC(15,2) NOT NULL CHECK (transaction_amount >= 0),
    transaction_kind VARCHAR(30) NOT NULL
        CHECK (transaction_kind IN ('CHECK_CARD', 'ACCOUNT_TRANSFER', 'ACCOUNT_WITHDRAWAL', 'ACCOUNT_DEPOSIT')),
    merchant_name VARCHAR(150),
    transaction_summary VARCHAR(255),
    transaction_memo VARCHAR(255),
    transaction_after_balance NUMERIC(15,2) CHECK (transaction_after_balance >= 0),
    main_category_id BIGINT,
    sub_category_id BIGINT,
    is_reflected_in_spending BOOLEAN NOT NULL DEFAULT TRUE,
    event_status VARCHAR(30) NOT NULL DEFAULT 'NORMAL'
        CHECK (event_status IN ('NORMAL', 'CANCELED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_poco_transactions_user FOREIGN KEY (user_id)
        REFERENCES poco_core.users(user_id),
    CONSTRAINT fk_poco_transactions_account FOREIGN KEY (account_id)
        REFERENCES poco_core.accounts(account_id),
    CONSTRAINT fk_poco_transactions_card FOREIGN KEY (card_id)
        REFERENCES bank_ledger.cards(card_id),
    CONSTRAINT fk_poco_transactions_main_category FOREIGN KEY (main_category_id)
        REFERENCES poco_core.main_categories(main_category_id),
    CONSTRAINT fk_poco_transactions_sub_category FOREIGN KEY (sub_category_id)
        REFERENCES poco_core.sub_categories(sub_category_id)
);

CREATE INDEX IF NOT EXISTS idx_poco_transactions_user_id ON poco_core.transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_poco_transactions_account_id ON poco_core.transactions(account_id);
CREATE INDEX IF NOT EXISTS idx_poco_transactions_card_id ON poco_core.transactions(card_id);
CREATE INDEX IF NOT EXISTS idx_poco_transactions_transaction_at ON poco_core.transactions(transaction_at DESC);
CREATE INDEX IF NOT EXISTS idx_poco_transactions_main_category_id ON poco_core.transactions(main_category_id);
CREATE INDEX IF NOT EXISTS idx_poco_transactions_sub_category_id ON poco_core.transactions(sub_category_id);

CREATE TABLE IF NOT EXISTS poco_core.transaction_category_corrections (
    transaction_category_correction_id BIGSERIAL PRIMARY KEY,
    transaction_id BIGINT NOT NULL,
    previous_main_category_id BIGINT,
    previous_sub_category_id BIGINT,
    corrected_main_category_id BIGINT NOT NULL,
    corrected_sub_category_id BIGINT,
    corrected_by_user_id BIGINT NOT NULL,
    correction_reason TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_tx_corrections_transaction FOREIGN KEY (transaction_id)
        REFERENCES poco_core.transactions(transaction_id),
    CONSTRAINT fk_tx_corrections_prev_main FOREIGN KEY (previous_main_category_id)
        REFERENCES poco_core.main_categories(main_category_id),
    CONSTRAINT fk_tx_corrections_prev_sub FOREIGN KEY (previous_sub_category_id)
        REFERENCES poco_core.sub_categories(sub_category_id),
    CONSTRAINT fk_tx_corrections_new_main FOREIGN KEY (corrected_main_category_id)
        REFERENCES poco_core.main_categories(main_category_id),
    CONSTRAINT fk_tx_corrections_new_sub FOREIGN KEY (corrected_sub_category_id)
        REFERENCES poco_core.sub_categories(sub_category_id),
    CONSTRAINT fk_tx_corrections_user FOREIGN KEY (corrected_by_user_id)
        REFERENCES poco_core.users(user_id)
);

CREATE INDEX IF NOT EXISTS idx_tx_corrections_transaction_id
    ON poco_core.transaction_category_corrections(transaction_id);

CREATE TABLE IF NOT EXISTS poco_core.budgets (
    budget_id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    year_month CHAR(6) NOT NULL CHECK (year_month ~ '^[0-9]{6}$'),
    main_category_id BIGINT NOT NULL,
    target_amount NUMERIC(15,2) NOT NULL CHECK (target_amount >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_poco_budgets_user FOREIGN KEY (user_id)
        REFERENCES poco_core.users(user_id),
    CONSTRAINT fk_poco_budgets_main_category FOREIGN KEY (main_category_id)
        REFERENCES poco_core.main_categories(main_category_id),
    CONSTRAINT uq_poco_budgets UNIQUE (user_id, year_month, main_category_id)
);

CREATE INDEX IF NOT EXISTS idx_poco_budgets_user_id ON poco_core.budgets(user_id);
CREATE INDEX IF NOT EXISTS idx_poco_budgets_year_month ON poco_core.budgets(year_month);

CREATE TABLE IF NOT EXISTS poco_core.budget_adjustments (
    budget_adjustment_id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    year_month CHAR(6) NOT NULL CHECK (year_month ~ '^[0-9]{6}$'),
    reason_type VARCHAR(30) NOT NULL
        CHECK (reason_type IN ('OVERSPENDING', 'USER_REQUEST', 'MONTHLY_REBALANCE')),
    status VARCHAR(30) NOT NULL DEFAULT 'PROPOSED'
        CHECK (status IN ('PROPOSED', 'CONFIRMED', 'DISMISSED')),
    summary_text TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    confirmed_at TIMESTAMPTZ,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_budget_adjustments_user FOREIGN KEY (user_id)
        REFERENCES poco_core.users(user_id)
);

CREATE INDEX IF NOT EXISTS idx_budget_adjustments_user_month
    ON poco_core.budget_adjustments(user_id, year_month, status);

CREATE TABLE IF NOT EXISTS poco_core.budget_adjustment_items (
    budget_adjustment_item_id BIGSERIAL PRIMARY KEY,
    budget_adjustment_id BIGINT NOT NULL,
    main_category_id BIGINT NOT NULL,
    before_amount NUMERIC(15,2) NOT NULL CHECK (before_amount >= 0),
    after_amount NUMERIC(15,2) NOT NULL CHECK (after_amount >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_budget_adjustment_items_adjustment FOREIGN KEY (budget_adjustment_id)
        REFERENCES poco_core.budget_adjustments(budget_adjustment_id)
        ON DELETE CASCADE,
    CONSTRAINT fk_budget_adjustment_items_main_category FOREIGN KEY (main_category_id)
        REFERENCES poco_core.main_categories(main_category_id)
);

CREATE INDEX IF NOT EXISTS idx_budget_adjustment_items_adjustment_id
    ON poco_core.budget_adjustment_items(budget_adjustment_id);

CREATE TABLE IF NOT EXISTS poco_core.card_products (
    card_product_id BIGSERIAL PRIMARY KEY,
    card_issuer_name VARCHAR(100) NOT NULL,
    card_name VARCHAR(150) NOT NULL,
    card_type_name VARCHAR(100) NOT NULL,
    annual_fee NUMERIC(15,2) NOT NULL DEFAULT 0 CHECK (annual_fee >= 0),
    card_image_url TEXT,
    card_description TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE'
        CHECK (status IN ('ACTIVE', 'INACTIVE')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS poco_core.card_product_benefits (
    card_product_benefit_id BIGSERIAL PRIMARY KEY,
    card_product_id BIGINT NOT NULL,
    benefit_name VARCHAR(150) NOT NULL,
    benefit_category_name VARCHAR(100) NOT NULL,
    discount_rate NUMERIC(5,2) NOT NULL CHECK (discount_rate >= 0 AND discount_rate <= 100),
    benefit_limit_amount NUMERIC(15,2) NOT NULL DEFAULT 0 CHECK (benefit_limit_amount >= 0),
    condition_text TEXT,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_poco_card_product_benefits_product FOREIGN KEY (card_product_id)
        REFERENCES poco_core.card_products(card_product_id)
        ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_poco_card_product_benefits_product_id
    ON poco_core.card_product_benefits(card_product_id);

CREATE TABLE IF NOT EXISTS poco_core.reports (
    report_id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    report_type VARCHAR(30) NOT NULL
        CHECK (report_type IN ('MONTHLY')),
    period_start_date DATE NOT NULL,
    period_end_date DATE NOT NULL,
    total_income NUMERIC(15,2) NOT NULL DEFAULT 0 CHECK (total_income >= 0),
    total_expense NUMERIC(15,2) NOT NULL DEFAULT 0 CHECK (total_expense >= 0),
    remaining_amount NUMERIC(15,2) NOT NULL DEFAULT 0,
    summary_text TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_poco_reports_user FOREIGN KEY (user_id)
        REFERENCES poco_core.users(user_id),
    CONSTRAINT ck_poco_reports_period CHECK (period_end_date >= period_start_date)
);

CREATE INDEX IF NOT EXISTS idx_poco_reports_user_id ON poco_core.reports(user_id);
CREATE INDEX IF NOT EXISTS idx_poco_reports_period ON poco_core.reports(period_start_date, period_end_date);

CREATE TABLE IF NOT EXISTS poco_core.notifications (
    notification_id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    notification_type VARCHAR(50) NOT NULL,
    title VARCHAR(200) NOT NULL,
    body TEXT NOT NULL,
    reference_type VARCHAR(50),
    reference_id BIGINT,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    read_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_poco_notifications_user FOREIGN KEY (user_id)
        REFERENCES poco_core.users(user_id)
);

CREATE INDEX IF NOT EXISTS idx_poco_notifications_user_id ON poco_core.notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_poco_notifications_is_read ON poco_core.notifications(user_id, is_read);

-- =============================
-- analytics
-- =============================

CREATE TABLE IF NOT EXISTS analytics.user_weekly_budget_status (
    user_weekly_budget_status_id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    week_start_date DATE NOT NULL,
    week_end_date DATE NOT NULL,
    total_budget_amount NUMERIC(15,2) NOT NULL DEFAULT 0 CHECK (total_budget_amount >= 0),
    total_spent_amount NUMERIC(15,2) NOT NULL DEFAULT 0 CHECK (total_spent_amount >= 0),
    remaining_amount NUMERIC(15,2) NOT NULL DEFAULT 0,
    overspending_risk_level VARCHAR(20) NOT NULL DEFAULT 'NORMAL'
        CHECK (overspending_risk_level IN ('NORMAL', 'CAUTION', 'DANGER')),
    status VARCHAR(20) NOT NULL DEFAULT 'OPEN'
        CHECK (status IN ('OPEN', 'CLOSED')),
    last_transaction_at TIMESTAMPTZ,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_weekly_budget_status_user FOREIGN KEY (user_id)
        REFERENCES poco_core.users(user_id),
    CONSTRAINT ck_weekly_budget_status_period CHECK (week_end_date >= week_start_date),
    CONSTRAINT uq_weekly_budget_status UNIQUE (user_id, week_start_date, week_end_date)
);

CREATE INDEX IF NOT EXISTS idx_weekly_budget_status_user_period
    ON analytics.user_weekly_budget_status(user_id, week_start_date, week_end_date);

CREATE TABLE IF NOT EXISTS analytics.user_weekly_category_spending (
    user_weekly_category_spending_id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    week_start_date DATE NOT NULL,
    week_end_date DATE NOT NULL,
    main_category_id BIGINT NOT NULL,
    spent_amount NUMERIC(15,2) NOT NULL DEFAULT 0 CHECK (spent_amount >= 0),
    transaction_count INTEGER NOT NULL DEFAULT 0 CHECK (transaction_count >= 0),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_weekly_category_spending_user FOREIGN KEY (user_id)
        REFERENCES poco_core.users(user_id),
    CONSTRAINT fk_weekly_category_spending_main_category FOREIGN KEY (main_category_id)
        REFERENCES poco_core.main_categories(main_category_id),
    CONSTRAINT ck_weekly_category_spending_period CHECK (week_end_date >= week_start_date),
    CONSTRAINT uq_weekly_category_spending UNIQUE (user_id, week_start_date, week_end_date, main_category_id)
);

CREATE INDEX IF NOT EXISTS idx_weekly_category_spending_user_period
    ON analytics.user_weekly_category_spending(user_id, week_start_date, week_end_date);

CREATE TABLE IF NOT EXISTS analytics.user_monthly_budget_status (
    user_monthly_budget_status_id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    year_month CHAR(6) NOT NULL CHECK (year_month ~ '^[0-9]{6}$'),
    total_budget_amount NUMERIC(15,2) NOT NULL DEFAULT 0 CHECK (total_budget_amount >= 0),
    total_spent_amount NUMERIC(15,2) NOT NULL DEFAULT 0 CHECK (total_spent_amount >= 0),
    remaining_amount NUMERIC(15,2) NOT NULL DEFAULT 0,
    overspending_risk_level VARCHAR(20) NOT NULL DEFAULT 'NORMAL'
        CHECK (overspending_risk_level IN ('NORMAL', 'CAUTION', 'DANGER')),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_monthly_budget_status_user FOREIGN KEY (user_id)
        REFERENCES poco_core.users(user_id),
    CONSTRAINT uq_monthly_budget_status UNIQUE (user_id, year_month)
);

CREATE INDEX IF NOT EXISTS idx_monthly_budget_status_user_month
    ON analytics.user_monthly_budget_status(user_id, year_month);

CREATE TABLE IF NOT EXISTS analytics.user_monthly_category_spending (
    user_monthly_category_spending_id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    year_month CHAR(6) NOT NULL CHECK (year_month ~ '^[0-9]{6}$'),
    main_category_id BIGINT NOT NULL,
    spent_amount NUMERIC(15,2) NOT NULL DEFAULT 0 CHECK (spent_amount >= 0),
    transaction_count INTEGER NOT NULL DEFAULT 0 CHECK (transaction_count >= 0),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_category_spending_user FOREIGN KEY (user_id)
        REFERENCES poco_core.users(user_id),
    CONSTRAINT fk_category_spending_main_category FOREIGN KEY (main_category_id)
        REFERENCES poco_core.main_categories(main_category_id),
    CONSTRAINT uq_category_spending UNIQUE (user_id, year_month, main_category_id)
);

CREATE INDEX IF NOT EXISTS idx_category_spending_user_month
    ON analytics.user_monthly_category_spending(user_id, year_month);

CREATE TABLE IF NOT EXISTS analytics.user_spending_features (
    user_spending_feature_id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    average_monthly_spending NUMERIC(15,2) NOT NULL DEFAULT 0 CHECK (average_monthly_spending >= 0),
    average_weekly_spending NUMERIC(15,2) NOT NULL DEFAULT 0 CHECK (average_weekly_spending >= 0),
    salary_to_spending_ratio NUMERIC(10,4),
    last_feature_calculated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_spending_features_user FOREIGN KEY (user_id)
        REFERENCES poco_core.users(user_id)
);

-- =============================
-- outbox
-- =============================

CREATE TABLE IF NOT EXISTS outbox.outbox_events (
    outbox_event_id BIGSERIAL PRIMARY KEY,
    aggregate_type VARCHAR(100) NOT NULL,
    aggregate_id VARCHAR(100) NOT NULL,
    event_type VARCHAR(100) NOT NULL,
    event_version VARCHAR(20) NOT NULL DEFAULT 'v1',
    partition_key VARCHAR(100) NOT NULL,
    payload JSONB NOT NULL,
    publish_status VARCHAR(20) NOT NULL DEFAULT 'PENDING'
        CHECK (publish_status IN ('PENDING', 'PUBLISHED', 'FAILED')),
    retry_count INTEGER NOT NULL DEFAULT 0 CHECK (retry_count >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    published_at TIMESTAMPTZ,
    next_retry_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_outbox_publish_status
    ON outbox.outbox_events(publish_status, created_at);
CREATE INDEX IF NOT EXISTS idx_outbox_partition_key
    ON outbox.outbox_events(partition_key);

-- =============================
-- invest
-- =============================

CREATE TABLE IF NOT EXISTS invest.users (
    user_id BIGSERIAL PRIMARY KEY,
    poco_user_id BIGINT NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    phone_number VARCHAR(20) NOT NULL UNIQUE,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE'
        CHECK (status IN ('ACTIVE', 'INACTIVE')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_invest_users_poco_user FOREIGN KEY (poco_user_id)
        REFERENCES poco_core.users(user_id)
);

CREATE TABLE IF NOT EXISTS invest.account_connections (
    investment_connection_id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    connection_status VARCHAR(30) NOT NULL DEFAULT 'CONNECTED'
        CHECK (connection_status IN ('CONNECTED', 'DISCONNECTED', 'REVOKED')),
    connected_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    last_synced_at TIMESTAMPTZ,
    revoked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_invest_connections_user FOREIGN KEY (user_id)
        REFERENCES invest.users(user_id)
);

CREATE TABLE IF NOT EXISTS invest.accounts (
    account_id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    account_no VARCHAR(50) NOT NULL UNIQUE,
    account_name VARCHAR(100) NOT NULL,
    cash_balance NUMERIC(15,2) NOT NULL DEFAULT 0 CHECK (cash_balance >= 0),
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE'
        CHECK (status IN ('ACTIVE', 'INACTIVE')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_invest_accounts_user FOREIGN KEY (user_id)
        REFERENCES invest.users(user_id)
);

CREATE INDEX IF NOT EXISTS idx_invest_accounts_user_id ON invest.accounts(user_id);

CREATE TABLE IF NOT EXISTS invest.etf_products (
    etf_product_id BIGSERIAL PRIMARY KEY,
    ticker VARCHAR(30) NOT NULL UNIQUE,
    product_name VARCHAR(150) NOT NULL,
    market VARCHAR(50) NOT NULL,
    asset_class VARCHAR(50) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE'
        CHECK (status IN ('ACTIVE', 'INACTIVE')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_invest_etf_products_market ON invest.etf_products(market);
CREATE INDEX IF NOT EXISTS idx_invest_etf_products_asset_class ON invest.etf_products(asset_class);

CREATE TABLE IF NOT EXISTS invest.etf_price_histories (
    etf_price_history_id BIGSERIAL PRIMARY KEY,
    etf_product_id BIGINT NOT NULL,
    price_date DATE NOT NULL,
    close_price NUMERIC(15,2) NOT NULL CHECK (close_price >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_invest_etf_price_histories_product FOREIGN KEY (etf_product_id)
        REFERENCES invest.etf_products(etf_product_id)
        ON DELETE CASCADE,
    CONSTRAINT uq_invest_etf_price_histories UNIQUE (etf_product_id, price_date)
);

CREATE INDEX IF NOT EXISTS idx_invest_etf_price_histories_product_id ON invest.etf_price_histories(etf_product_id);
CREATE INDEX IF NOT EXISTS idx_invest_etf_price_histories_price_date ON invest.etf_price_histories(price_date DESC);

CREATE TABLE IF NOT EXISTS invest.orders (
    order_id BIGSERIAL PRIMARY KEY,
    brokerage_account_id BIGINT NOT NULL,
    etf_product_id BIGINT NOT NULL,
    order_type VARCHAR(10) NOT NULL CHECK (order_type IN ('BUY', 'SELL')),
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    price NUMERIC(15,2) NOT NULL CHECK (price >= 0),
    total_amount NUMERIC(15,2) NOT NULL CHECK (total_amount >= 0),
    order_status VARCHAR(20) NOT NULL DEFAULT 'FILLED'
        CHECK (order_status IN ('FILLED', 'CANCELED')),
    ordered_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_invest_orders_account FOREIGN KEY (brokerage_account_id)
        REFERENCES invest.accounts(account_id),
    CONSTRAINT fk_invest_orders_product FOREIGN KEY (etf_product_id)
        REFERENCES invest.etf_products(etf_product_id)
);

CREATE INDEX IF NOT EXISTS idx_invest_orders_account_id ON invest.orders(brokerage_account_id);
CREATE INDEX IF NOT EXISTS idx_invest_orders_product_id ON invest.orders(etf_product_id);
CREATE INDEX IF NOT EXISTS idx_invest_orders_ordered_at ON invest.orders(ordered_at DESC);

CREATE TABLE IF NOT EXISTS invest.holdings (
    holding_id BIGSERIAL PRIMARY KEY,
    brokerage_account_id BIGINT NOT NULL,
    etf_product_id BIGINT NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity >= 0),
    average_buy_price NUMERIC(15,2) NOT NULL DEFAULT 0 CHECK (average_buy_price >= 0),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_invest_holdings_account FOREIGN KEY (brokerage_account_id)
        REFERENCES invest.accounts(account_id),
    CONSTRAINT fk_invest_holdings_product FOREIGN KEY (etf_product_id)
        REFERENCES invest.etf_products(etf_product_id),
    CONSTRAINT uq_invest_holdings UNIQUE (brokerage_account_id, etf_product_id)
);

CREATE INDEX IF NOT EXISTS idx_invest_holdings_account_id ON invest.holdings(brokerage_account_id);
CREATE INDEX IF NOT EXISTS idx_invest_holdings_product_id ON invest.holdings(etf_product_id);


-- =============================
-- seed data
-- =============================

-- 제공받은 기본 카테고리 데이터만 적재한다.
-- 아래 시드 외의 기본 데이터(약관 종류, 카드 상품, ETF 상품, 샌드박스 사용자/계좌/가맹점 등)는
-- 별도 명세가 없어서 임의 생성하지 않는다.

INSERT INTO poco_core.main_categories (
    category_name,
    description
) VALUES
    ('MAIN', NULL),
    ('FOOD', NULL),
    ('LIVING', NULL),
    ('TRANSPORT', NULL),
    ('FIXED', NULL),
    ('HEALTH', NULL),
    ('LEISURE', NULL),
    ('SAVING', NULL);

INSERT INTO poco_core.sub_categories (
    category_name,
    description
) VALUES
    ('음식점', NULL),
    ('카페', NULL),
    ('배달', NULL),
    ('편의점/간식', NULL),
    ('술/주점', NULL),
    ('베이커리', NULL),
    ('패스트푸드', NULL),
    ('마트', NULL),
    ('생필품', NULL),
    ('온라인쇼핑(생활)', NULL),
    ('세탁/청소', NULL),
    ('반려동물', NULL),
    ('육아용품', NULL),
    ('문구/잡화', NULL),
    ('대중교통', NULL),
    ('택시', NULL),
    ('주유', NULL),
    ('주차', NULL),
    ('하이패스', NULL),
    ('자동차정비', NULL),
    ('렌터카', NULL),
    ('전동킥보드/공유모빌리티', NULL),
    ('월세', NULL),
    ('관리비', NULL),
    ('전기요금', NULL),
    ('가스요금', NULL),
    ('수도요금', NULL),
    ('통신비', NULL),
    ('인터넷요금', NULL),
    ('보험료', NULL),
    ('구독료', NULL),
    ('교육비', NULL),
    ('학원비', NULL),
    ('등록금', NULL),
    ('병원', NULL),
    ('약국', NULL),
    ('건강검진', NULL),
    ('운동/헬스', NULL),
    ('심리상담', NULL),
    ('안경/렌즈', NULL),
    ('패션/의류', NULL),
    ('신발', NULL),
    ('뷰티/화장품', NULL),
    ('미용실/네일', NULL),
    ('취미', NULL),
    ('영화/공연', NULL),
    ('게임', NULL),
    ('도서', NULL),
    ('여행', NULL),
    ('숙박', NULL),
    ('항공', NULL),
    ('기차/버스(장거리)', NULL),
    ('선물', NULL),
    ('데이트', NULL),
    ('저축', NULL),
    ('투자', NULL),
    ('비상금 적립', NULL),
    ('여행 적금', NULL),
    ('목표 자금 이체', NULL),
    ('경조사', NULL),
    ('회비', NULL),
    ('수수료', NULL),
    ('환불/취소', NULL),
    ('이체', NULL),
    ('현금인출', NULL),
    ('ATM 수수료', NULL),
    ('기부', NULL),
    ('세금/공공납부', NULL),
    ('벌금/과태료', NULL),
    ('미분류', NULL);

INSERT INTO poco_core.sub_category_priority_mappings (
    sub_category_id,
    priority_no,
    mapping_type,
    main_category_id,
    special_rule_code
)
SELECT
    sc.sub_category_id,
    src.priority_no,
    CASE
        WHEN src.target_code IN ('원거래통장', '제외') THEN 'SPECIAL_RULE'
        ELSE 'MAIN_CATEGORY'
    END AS mapping_type,
    mc.main_category_id,
    CASE
        WHEN src.target_code IN ('원거래통장', '제외') THEN src.target_code
        ELSE NULL
    END AS special_rule_code
FROM (
    VALUES
        ('음식점', 1, 'FOOD'),
        ('음식점', 2, 'LIVING'),
        ('음식점', 3, 'MAIN'),
        ('카페', 1, 'FOOD'),
        ('카페', 2, 'LEISURE'),
        ('카페', 3, 'MAIN'),
        ('배달', 1, 'FOOD'),
        ('배달', 2, 'LIVING'),
        ('배달', 3, 'MAIN'),
        ('편의점/간식', 1, 'FOOD'),
        ('편의점/간식', 2, 'LIVING'),
        ('편의점/간식', 3, 'MAIN'),
        ('술/주점', 1, 'FOOD'),
        ('술/주점', 2, 'LEISURE'),
        ('술/주점', 3, 'MAIN'),
        ('베이커리', 1, 'FOOD'),
        ('베이커리', 2, 'LIVING'),
        ('베이커리', 3, 'MAIN'),
        ('패스트푸드', 1, 'FOOD'),
        ('패스트푸드', 2, 'LIVING'),
        ('패스트푸드', 3, 'MAIN'),
        ('마트', 1, 'LIVING'),
        ('마트', 2, 'FOOD'),
        ('마트', 3, 'MAIN'),
        ('생필품', 1, 'LIVING'),
        ('생필품', 2, 'LEISURE'),
        ('생필품', 3, 'MAIN'),
        ('온라인쇼핑(생활)', 1, 'LIVING'),
        ('온라인쇼핑(생활)', 2, 'LEISURE'),
        ('온라인쇼핑(생활)', 3, 'MAIN'),
        ('세탁/청소', 1, 'LIVING'),
        ('세탁/청소', 2, 'FIXED'),
        ('세탁/청소', 3, 'MAIN'),
        ('반려동물', 1, 'LIVING'),
        ('반려동물', 2, 'LEISURE'),
        ('반려동물', 3, 'MAIN'),
        ('육아용품', 1, 'LIVING'),
        ('육아용품', 2, 'FIXED'),
        ('육아용품', 3, 'MAIN'),
        ('문구/잡화', 1, 'LIVING'),
        ('문구/잡화', 2, 'LEISURE'),
        ('문구/잡화', 3, 'MAIN'),
        ('대중교통', 1, 'TRANSPORT'),
        ('대중교통', 2, 'LIVING'),
        ('대중교통', 3, 'MAIN'),
        ('택시', 1, 'TRANSPORT'),
        ('택시', 2, 'LIVING'),
        ('택시', 3, 'MAIN'),
        ('주유', 1, 'TRANSPORT'),
        ('주유', 2, 'LIVING'),
        ('주유', 3, 'MAIN'),
        ('주차', 1, 'TRANSPORT'),
        ('주차', 2, 'LIVING'),
        ('주차', 3, 'MAIN'),
        ('하이패스', 1, 'TRANSPORT'),
        ('하이패스', 2, 'LIVING'),
        ('하이패스', 3, 'MAIN'),
        ('자동차정비', 1, 'TRANSPORT'),
        ('자동차정비', 2, 'LIVING'),
        ('자동차정비', 3, 'MAIN'),
        ('렌터카', 1, 'TRANSPORT'),
        ('렌터카', 2, 'LEISURE'),
        ('렌터카', 3, 'MAIN'),
        ('전동킥보드/공유모빌리티', 1, 'TRANSPORT'),
        ('전동킥보드/공유모빌리티', 2, 'LEISURE'),
        ('전동킥보드/공유모빌리티', 3, 'MAIN'),
        ('월세', 1, 'FIXED'),
        ('월세', 2, 'MAIN'),
        ('월세', 3, 'MAIN'),
        ('관리비', 1, 'FIXED'),
        ('관리비', 2, 'LIVING'),
        ('관리비', 3, 'MAIN'),
        ('전기요금', 1, 'FIXED'),
        ('전기요금', 2, 'LIVING'),
        ('전기요금', 3, 'MAIN'),
        ('가스요금', 1, 'FIXED'),
        ('가스요금', 2, 'LIVING'),
        ('가스요금', 3, 'MAIN'),
        ('수도요금', 1, 'FIXED'),
        ('수도요금', 2, 'LIVING'),
        ('수도요금', 3, 'MAIN'),
        ('통신비', 1, 'FIXED'),
        ('통신비', 2, 'LIVING'),
        ('통신비', 3, 'MAIN'),
        ('인터넷요금', 1, 'FIXED'),
        ('인터넷요금', 2, 'LIVING'),
        ('인터넷요금', 3, 'MAIN'),
        ('보험료', 1, 'FIXED'),
        ('보험료', 2, 'MAIN'),
        ('보험료', 3, 'MAIN'),
        ('구독료', 1, 'FIXED'),
        ('구독료', 2, 'LEISURE'),
        ('구독료', 3, 'MAIN'),
        ('교육비', 1, 'FIXED'),
        ('교육비', 2, 'LIVING'),
        ('교육비', 3, 'MAIN'),
        ('학원비', 1, 'FIXED'),
        ('학원비', 2, 'LIVING'),
        ('학원비', 3, 'MAIN'),
        ('등록금', 1, 'FIXED'),
        ('등록금', 2, 'SAVING'),
        ('등록금', 3, 'MAIN'),
        ('병원', 1, 'HEALTH'),
        ('병원', 2, 'LIVING'),
        ('병원', 3, 'MAIN'),
        ('약국', 1, 'HEALTH'),
        ('약국', 2, 'LIVING'),
        ('약국', 3, 'MAIN'),
        ('건강검진', 1, 'HEALTH'),
        ('건강검진', 2, 'FIXED'),
        ('건강검진', 3, 'MAIN'),
        ('운동/헬스', 1, 'HEALTH'),
        ('운동/헬스', 2, 'LEISURE'),
        ('운동/헬스', 3, 'MAIN'),
        ('심리상담', 1, 'HEALTH'),
        ('심리상담', 2, 'LIVING'),
        ('심리상담', 3, 'MAIN'),
        ('안경/렌즈', 1, 'HEALTH'),
        ('안경/렌즈', 2, 'LIVING'),
        ('안경/렌즈', 3, 'MAIN'),
        ('패션/의류', 1, 'LEISURE'),
        ('패션/의류', 2, 'LIVING'),
        ('패션/의류', 3, 'MAIN'),
        ('신발', 1, 'LEISURE'),
        ('신발', 2, 'LIVING'),
        ('신발', 3, 'MAIN'),
        ('뷰티/화장품', 1, 'LEISURE'),
        ('뷰티/화장품', 2, 'LIVING'),
        ('뷰티/화장품', 3, 'MAIN'),
        ('미용실/네일', 1, 'LEISURE'),
        ('미용실/네일', 2, 'LIVING'),
        ('미용실/네일', 3, 'MAIN'),
        ('취미', 1, 'LEISURE'),
        ('취미', 2, 'LIVING'),
        ('취미', 3, 'MAIN'),
        ('영화/공연', 1, 'LEISURE'),
        ('영화/공연', 2, 'MAIN'),
        ('영화/공연', 3, 'MAIN'),
        ('게임', 1, 'LEISURE'),
        ('게임', 2, 'MAIN'),
        ('게임', 3, 'MAIN'),
        ('도서', 1, 'LEISURE'),
        ('도서', 2, 'LIVING'),
        ('도서', 3, 'MAIN'),
        ('여행', 1, 'LEISURE'),
        ('여행', 2, 'SAVING'),
        ('여행', 3, 'MAIN'),
        ('숙박', 1, 'LEISURE'),
        ('숙박', 2, 'SAVING'),
        ('숙박', 3, 'MAIN'),
        ('항공', 1, 'LEISURE'),
        ('항공', 2, 'SAVING'),
        ('항공', 3, 'MAIN'),
        ('기차/버스(장거리)', 1, 'LEISURE'),
        ('기차/버스(장거리)', 2, 'TRANSPORT'),
        ('기차/버스(장거리)', 3, 'MAIN'),
        ('선물', 1, 'LEISURE'),
        ('선물', 2, 'LIVING'),
        ('선물', 3, 'MAIN'),
        ('데이트', 1, 'LEISURE'),
        ('데이트', 2, 'FOOD'),
        ('데이트', 3, 'MAIN'),
        ('저축', 1, 'SAVING'),
        ('저축', 2, 'MAIN'),
        ('저축', 3, 'MAIN'),
        ('투자', 1, 'SAVING'),
        ('투자', 2, 'MAIN'),
        ('투자', 3, 'MAIN'),
        ('비상금 적립', 1, 'SAVING'),
        ('비상금 적립', 2, 'MAIN'),
        ('비상금 적립', 3, 'MAIN'),
        ('여행 적금', 1, 'SAVING'),
        ('여행 적금', 2, 'LEISURE'),
        ('여행 적금', 3, 'MAIN'),
        ('목표 자금 이체', 1, 'SAVING'),
        ('목표 자금 이체', 2, 'MAIN'),
        ('목표 자금 이체', 3, 'MAIN'),
        ('경조사', 1, 'LIVING'),
        ('경조사', 2, 'LEISURE'),
        ('경조사', 3, 'MAIN'),
        ('회비', 1, 'LIVING'),
        ('회비', 2, 'MAIN'),
        ('회비', 3, 'MAIN'),
        ('수수료', 1, 'LIVING'),
        ('수수료', 2, 'FIXED'),
        ('수수료', 3, 'MAIN'),
        ('환불/취소', 1, '원거래통장'),
        ('환불/취소', 2, 'MAIN'),
        ('환불/취소', 3, 'MAIN'),
        ('이체', 1, '제외'),
        ('이체', 2, '제외'),
        ('이체', 3, '제외'),
        ('현금인출', 1, 'LIVING'),
        ('현금인출', 2, 'MAIN'),
        ('현금인출', 3, 'MAIN'),
        ('ATM 수수료', 1, 'LIVING'),
        ('ATM 수수료', 2, 'FIXED'),
        ('ATM 수수료', 3, 'MAIN'),
        ('기부', 1, 'LEISURE'),
        ('기부', 2, 'LIVING'),
        ('기부', 3, 'MAIN'),
        ('세금/공공납부', 1, 'FIXED'),
        ('세금/공공납부', 2, 'MAIN'),
        ('세금/공공납부', 3, 'MAIN'),
        ('벌금/과태료', 1, 'FIXED'),
        ('벌금/과태료', 2, 'MAIN'),
        ('벌금/과태료', 3, 'MAIN'),
        ('미분류', 1, 'MAIN'),
        ('미분류', 2, 'MAIN'),
        ('미분류', 3, 'MAIN')
) AS src(sub_category_name, priority_no, target_code)
JOIN poco_core.sub_categories sc
    ON sc.category_name = src.sub_category_name
LEFT JOIN poco_core.main_categories mc
    ON mc.category_name = src.target_code
ORDER BY sc.sub_category_id, src.priority_no;

INSERT INTO bank_ledger.categories (
    category_name,
    category_description,
    status
) VALUES
    ('음식점', NULL, 'ACTIVE'),
    ('카페', NULL, 'ACTIVE'),
    ('배달', NULL, 'ACTIVE'),
    ('편의점/간식', NULL, 'ACTIVE'),
    ('술/주점', NULL, 'ACTIVE'),
    ('베이커리', NULL, 'ACTIVE'),
    ('패스트푸드', NULL, 'ACTIVE'),
    ('마트', NULL, 'ACTIVE'),
    ('생필품', NULL, 'ACTIVE'),
    ('온라인쇼핑(생활)', NULL, 'ACTIVE'),
    ('세탁/청소', NULL, 'ACTIVE'),
    ('반려동물', NULL, 'ACTIVE'),
    ('육아용품', NULL, 'ACTIVE'),
    ('문구/잡화', NULL, 'ACTIVE'),
    ('대중교통', NULL, 'ACTIVE'),
    ('택시', NULL, 'ACTIVE'),
    ('주유', NULL, 'ACTIVE'),
    ('주차', NULL, 'ACTIVE'),
    ('하이패스', NULL, 'ACTIVE'),
    ('자동차정비', NULL, 'ACTIVE'),
    ('렌터카', NULL, 'ACTIVE'),
    ('전동킥보드/공유모빌리티', NULL, 'ACTIVE'),
    ('월세', NULL, 'ACTIVE'),
    ('관리비', NULL, 'ACTIVE'),
    ('전기요금', NULL, 'ACTIVE'),
    ('가스요금', NULL, 'ACTIVE'),
    ('수도요금', NULL, 'ACTIVE'),
    ('통신비', NULL, 'ACTIVE'),
    ('인터넷요금', NULL, 'ACTIVE'),
    ('보험료', NULL, 'ACTIVE'),
    ('구독료', NULL, 'ACTIVE'),
    ('교육비', NULL, 'ACTIVE'),
    ('학원비', NULL, 'ACTIVE'),
    ('등록금', NULL, 'ACTIVE'),
    ('병원', NULL, 'ACTIVE'),
    ('약국', NULL, 'ACTIVE'),
    ('건강검진', NULL, 'ACTIVE'),
    ('운동/헬스', NULL, 'ACTIVE'),
    ('심리상담', NULL, 'ACTIVE'),
    ('안경/렌즈', NULL, 'ACTIVE'),
    ('패션/의류', NULL, 'ACTIVE'),
    ('신발', NULL, 'ACTIVE'),
    ('뷰티/화장품', NULL, 'ACTIVE'),
    ('미용실/네일', NULL, 'ACTIVE'),
    ('취미', NULL, 'ACTIVE'),
    ('영화/공연', NULL, 'ACTIVE'),
    ('게임', NULL, 'ACTIVE'),
    ('도서', NULL, 'ACTIVE'),
    ('여행', NULL, 'ACTIVE'),
    ('숙박', NULL, 'ACTIVE'),
    ('항공', NULL, 'ACTIVE'),
    ('기차/버스(장거리)', NULL, 'ACTIVE'),
    ('선물', NULL, 'ACTIVE'),
    ('데이트', NULL, 'ACTIVE'),
    ('저축', NULL, 'ACTIVE'),
    ('투자', NULL, 'ACTIVE'),
    ('비상금 적립', NULL, 'ACTIVE'),
    ('여행 적금', NULL, 'ACTIVE'),
    ('목표 자금 이체', NULL, 'ACTIVE'),
    ('경조사', NULL, 'ACTIVE'),
    ('회비', NULL, 'ACTIVE'),
    ('수수료', NULL, 'ACTIVE'),
    ('환불/취소', NULL, 'ACTIVE'),
    ('이체', NULL, 'ACTIVE'),
    ('현금인출', NULL, 'ACTIVE'),
    ('ATM 수수료', NULL, 'ACTIVE'),
    ('기부', NULL, 'ACTIVE'),
    ('세금/공공납부', NULL, 'ACTIVE'),
    ('벌금/과태료', NULL, 'ACTIVE'),
    ('미분류', NULL, 'ACTIVE');

-- =============================
-- ETF 상품 초기 데이터 (invest.etf_products)
-- =============================
INSERT INTO invest.etf_products (ticker, product_name, market, asset_class, status) VALUES
('360750', 'TIGER 미국S&P500', 'KOSPI', '주식-해외', 'ACTIVE'),
('402910', 'KODEX 미국S&P500TR', 'KOSPI', '주식-해외', 'ACTIVE'),
('133690', 'TIGER 미국나스닥100', 'KOSPI', '주식-해외', 'ACTIVE'),
('379810', 'KODEX 미국나스닥100TR', 'KOSPI', '주식-해외', 'ACTIVE'),
('069500', 'KODEX 200', 'KOSPI', '주식-국내', 'ACTIVE'),
('232080', 'TIGER 코스닥150', 'KOSPI', '주식-국내', 'ACTIVE'),
('229200', 'KODEX 코스닥150', 'KOSPI', '주식-국내', 'ACTIVE'),
('411060', 'ACE KRX금현물', 'KOSPI', '원자재', 'ACTIVE'),
('329200', 'TIGER 리츠부동산인프라', 'KOSPI', '부동산', 'ACTIVE'),
('223190', 'KODEX 코리아배당성장', 'KOSPI', '주식-국내', 'ACTIVE');

COMMIT;