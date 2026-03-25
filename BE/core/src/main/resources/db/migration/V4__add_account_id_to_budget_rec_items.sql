-- Add account_id column to budget_recommendation_items for mapping categories to specific accounts during onboarding
ALTER TABLE poco_core.budget_recommendation_items
ADD COLUMN IF NOT EXISTS account_id BIGINT;

COMMENT ON COLUMN poco_core.budget_recommendation_items.account_id IS 'The ID of the account assigned to this budget category';
