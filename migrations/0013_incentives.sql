-- V3.4 · incentives (docs/PRD-v3.md F17–F20).
-- F17 perks: kudos received and personal badges earn points; members request perks (learning
--     budget, half day off, equipment) from a manager-defined catalogue; managers approve.
-- F19 vesting: each confirmed contribution round grants units (shares or KRW) by final share,
--     vesting monthly after the round with an optional cliff.
-- F20 bonus tiers: the payout share rises with target achievement (e.g. 80% → 8%, 100% → 12%).
ALTER TABLE reward_settings ADD COLUMN tiers TEXT NOT NULL DEFAULT '[]';
ALTER TABLE reward_settings ADD COLUMN points_kudos INTEGER NOT NULL DEFAULT 10;
ALTER TABLE reward_settings ADD COLUMN points_badge INTEGER NOT NULL DEFAULT 20;
ALTER TABLE reward_settings ADD COLUMN vest_units INTEGER;
ALTER TABLE reward_settings ADD COLUMN vest_unit TEXT NOT NULL DEFAULT '주';
ALTER TABLE reward_settings ADD COLUMN vest_months INTEGER NOT NULL DEFAULT 12;
ALTER TABLE reward_settings ADD COLUMN vest_cliff INTEGER NOT NULL DEFAULT 0;

CREATE TABLE perks (
  id          TEXT PRIMARY KEY,
  title       TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  cost        INTEGER NOT NULL,
  active      INTEGER NOT NULL DEFAULT 1,
  version     INTEGER NOT NULL DEFAULT 1,
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);
CREATE TABLE perk_requests (
  id          TEXT PRIMARY KEY,
  member_id   TEXT NOT NULL,
  perk_id     TEXT NOT NULL,
  title       TEXT NOT NULL,          -- perk title at request time
  cost        INTEGER NOT NULL,       -- points at request time
  note        TEXT NOT NULL DEFAULT '',
  status      TEXT NOT NULL CHECK (status IN ('pending','approved','rejected','cancelled')),
  decided_by  TEXT,
  decided_at  TEXT,
  reason      TEXT NOT NULL DEFAULT '',
  created_at  TEXT NOT NULL,
  version     INTEGER NOT NULL DEFAULT 1
);
CREATE INDEX perk_requests_member ON perk_requests(member_id);
