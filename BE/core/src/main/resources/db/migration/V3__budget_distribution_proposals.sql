-- 예산 분배 제안 마스터
CREATE TABLE IF NOT EXISTS poco_core.budget_distribution_proposals (
    proposal_id   BIGINT       NOT NULL AUTO_INCREMENT,
    user_id       BIGINT       NOT NULL,
    year_month    VARCHAR(6)   NOT NULL,   -- e.g. '202603'
    salary_amount DECIMAL(15,2) NOT NULL,
    status        VARCHAR(20)  NOT NULL DEFAULT 'PENDING', -- PENDING / CONFIRMED / CANCELLED
    created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (proposal_id),
    INDEX idx_bdp_user_month (user_id, year_month)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 예산 분배 제안 항목 (계좌별 이체 금액)
CREATE TABLE IF NOT EXISTS poco_core.budget_distribution_proposal_items (
    item_id        BIGINT        NOT NULL AUTO_INCREMENT,
    proposal_id    BIGINT        NOT NULL,
    account_no     VARCHAR(50)   NOT NULL,
    account_name   VARCHAR(100)  NOT NULL,
    bank_name      VARCHAR(50)   NOT NULL,
    amount         DECIMAL(15,2) NOT NULL,
    category_label VARCHAR(50)   NOT NULL,
    PRIMARY KEY (item_id),
    CONSTRAINT fk_bdpi_proposal FOREIGN KEY (proposal_id)
        REFERENCES poco_core.budget_distribution_proposals(proposal_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
