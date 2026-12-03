-- V4.4 · conversations in cards (docs/PRD-v3.md F11). Short comments on a task or decision, with
-- @mentions (member ids) and, on a decision, a "confirm request" entry (kind = 'confirm').
CREATE TABLE record_comments (
  id         TEXT PRIMARY KEY,
  record_id  TEXT NOT NULL,
  author     TEXT NOT NULL,
  body       TEXT NOT NULL,
  kind       TEXT NOT NULL DEFAULT 'comment' CHECK (kind IN ('comment', 'confirm')),
  mentions   TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL,
  deleted_at TEXT
);
CREATE INDEX record_comments_record ON record_comments(record_id, created_at);
CREATE INDEX record_comments_created ON record_comments(created_at);
