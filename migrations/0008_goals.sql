-- V3.1 · squad goals (docs/PRD-v3.md F8): one OKR line per squad (= part) with 1–3 key metrics.
-- Tasks link to a goal with body.goalId; goal progress is computed from the linked tasks.
CREATE TABLE goals (
  id          TEXT PRIMARY KEY,
  part_id     TEXT NOT NULL,
  title       TEXT NOT NULL,
  period      TEXT NOT NULL DEFAULT '',
  metrics     TEXT NOT NULL DEFAULT '[]',   -- JSON [{ name, current, target, unit }]
  archived_at TEXT,
  created_by  TEXT NOT NULL,
  version     INTEGER NOT NULL DEFAULT 1,
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);
CREATE INDEX goals_part ON goals(part_id);
