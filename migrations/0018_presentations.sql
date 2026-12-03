-- v4 · presentation day (docs/PRD-v4.md F7): progress report + slide deck for outside executives.
-- Workspace schema. Drafts are generated from the records; everyone reads, managers edit.
CREATE TABLE presentations (
  id          TEXT PRIMARY KEY,
  title       TEXT NOT NULL,
  audience    TEXT NOT NULL DEFAULT '',
  present_on  TEXT NOT NULL,                  -- YYYY-MM-DD
  period_from TEXT NOT NULL,                  -- records counted from this day
  report      TEXT NOT NULL DEFAULT '',       -- progress report (plain text, sections)
  slides      TEXT NOT NULL DEFAULT '[]',     -- JSON [{ title, bullets: [..], notes }]
  source      TEXT NOT NULL DEFAULT 'facts',  -- facts | ai | edited
  shared_at   TEXT,                           -- final version announced to the team
  archived_at TEXT,
  created_by  TEXT NOT NULL,
  version     INTEGER NOT NULL DEFAULT 1,
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);
