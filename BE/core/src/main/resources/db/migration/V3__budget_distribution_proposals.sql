-- 예산 분배 제안 마스터
CREATE TABLE IF NOT EXISTS poco_core.budget_distribution_proposals (
    proposal_id   BIGSERIAL    PRIMARY KEY,
    user_id       BIGINT       NOT NULL,
    year_month    VARCHAR(6)   NOT NULL,   -- e.g. '202603'
    salary_amount DECIMAL(15,2) NOT NULL,
    status        VARCHAR(20)  NOT NULL DEFAULT 'PENDING', -- PENDING / CONFIRMED / CANCELLED
    created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_bdp_user_month ON poco_core.budget_distribution_proposals (user_id, year_month);

-- 예산 분배 제안 항목 (계좌별 이체 금액)
CREATE TABLE IF NOT EXISTS poco_core.budget_distribution_proposal_items (
    item_id        BIGSERIAL     PRIMARY KEY,
    proposal_id    BIGINT        NOT NULL,
    account_no     VARCHAR(50)   NOT NULL,
    account_name   VARCHAR(100)  NOT NULL,
    bank_name      VARCHAR(50)   NOT NULL,
    amount         DECIMAL(15,2) NOT NULL,
    category_label VARCHAR(50)   NOT NULL,
    CONSTRAINT fk_bdpi_proposal FOREIGN KEY (proposal_id)
        REFERENCES poco_core.budget_distribution_proposals(proposal_id) ON DELETE CASCADE
);
