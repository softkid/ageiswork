-- v5 F4 · reflection prompts (docs/PRD-v5.md). Private to the member who writes them: a weekly
-- "my week in 3 lines" and a milestone-end case (problem → actions → result) drafted from their own
-- records (optionally by AI). refs = the record ids a case cites.
CREATE TABLE reflections (
  id         TEXT PRIMARY KEY,
  member_id  TEXT NOT NULL,
  kind       TEXT NOT NULL CHECK (kind IN ('weekly', 'case')),
  period     TEXT NOT NULL,
  title      TEXT NOT NULL DEFAULT '',
  body       TEXT NOT NULL DEFAULT '{}',
  refs       TEXT NOT NULL DEFAULT '[]',
  source     TEXT NOT NULL DEFAULT 'manual',
  version    INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  deleted_at TEXT
);
CREATE UNIQUE INDEX reflections_period ON reflections(member_id, kind, period) WHERE deleted_at IS NULL;
