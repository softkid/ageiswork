-- V3.2 · recognition: peer thank-you cards (kudos) and badges (docs/PRD-v3.md F14).
-- Badges are awarded by rules from what the team already records (outcomes and habits, not raw
-- activity counts) and stored once per period so they don't flicker. member_id 'team' = team badge.
CREATE TABLE kudos (
  id          TEXT PRIMARY KEY,
  from_member TEXT NOT NULL,
  to_member   TEXT NOT NULL,
  sticker     TEXT NOT NULL,
  message     TEXT NOT NULL,
  record_id   TEXT,
  created_at  TEXT NOT NULL,
  deleted_at  TEXT
);
CREATE INDEX kudos_to ON kudos(to_member, created_at);
CREATE INDEX kudos_from ON kudos(from_member, created_at);

CREATE TABLE badge_awards (
  id          TEXT PRIMARY KEY,
  member_id   TEXT NOT NULL,
  badge       TEXT NOT NULL,
  period      TEXT NOT NULL,          -- week (monday), month (YYYY-MM), milestone id, or 'once'
  evidence    TEXT NOT NULL DEFAULT '{}',
  awarded_at  TEXT NOT NULL,
  UNIQUE (member_id, badge, period)
);
CREATE INDEX badge_awards_member ON badge_awards(member_id, awarded_at);
