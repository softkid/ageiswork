-- V3.2 · performance rewards (docs/PRD-v3.md F15). Managers enter revenue / profit and the payout
-- pool, compute a reference contribution score per member for a period, adjust it with reasons and
-- confirm it. Confirmed rounds keep the numbers they were confirmed with. Manager-only except the
-- team totals (team equity value, payout pool, target achievement) when show_team = 1.
CREATE TABLE reward_settings (
  id                  TEXT PRIMARY KEY CHECK (id = 'main'),
  target_revenue      INTEGER,
  actual_revenue      INTEGER,
  net_profit          INTEGER,
  pool_percent        REAL NOT NULL DEFAULT 10,   -- share of net profit paid out to the team
  equity_pool_percent REAL NOT NULL DEFAULT 0,    -- share of the company set aside for the team
  valuation           INTEGER,                    -- company / project valuation (optional)
  period_label        TEXT NOT NULL DEFAULT '',
  weights             TEXT NOT NULL DEFAULT '{}',
  show_team           INTEGER NOT NULL DEFAULT 1,
  version             INTEGER NOT NULL DEFAULT 1,
  updated_at          TEXT NOT NULL
);
INSERT INTO reward_settings (id, updated_at) VALUES ('main', datetime('now'));

CREATE TABLE contribution_rounds (
  id           TEXT PRIMARY KEY,
  label        TEXT NOT NULL,
  from_day     TEXT NOT NULL,
  to_day       TEXT NOT NULL,
  rows         TEXT NOT NULL,          -- JSON [{ member_id, auto_score, auto_pct, final_pct, reason, detail }]
  money        TEXT NOT NULL DEFAULT '{}', -- settings snapshot at confirmation
  status       TEXT NOT NULL CHECK (status IN ('draft','confirmed')),
  created_by   TEXT NOT NULL,
  created_at   TEXT NOT NULL,
  confirmed_by TEXT,
  confirmed_at TEXT,
  version      INTEGER NOT NULL DEFAULT 1,
  updated_at   TEXT NOT NULL
);
