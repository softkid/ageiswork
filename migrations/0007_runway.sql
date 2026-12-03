-- V3.1 · runway tracker (docs/PRD-v3.md F7). Cash on hand as of a date plus the monthly fixed cost;
-- burn and runway are computed from these and the existing purchases / funding rounds.
ALTER TABLE finance_settings ADD COLUMN cash_on_hand INTEGER;
ALTER TABLE finance_settings ADD COLUMN cash_as_of TEXT;
ALTER TABLE finance_settings ADD COLUMN monthly_fixed_cost INTEGER NOT NULL DEFAULT 0;
