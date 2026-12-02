-- V3.0 F3: AI suggestions inbox — AI (or a rule) proposes, a person applies or dismisses.
CREATE TABLE ai_suggestions (
  id          TEXT PRIMARY KEY,
  kind        TEXT NOT NULL,                 -- stalled | overdue | meeting_tasks | weekly_brief
  dedupe_key  TEXT NOT NULL UNIQUE,          -- the same situation is never proposed twice
  recipient   TEXT,                          -- member id (NULL when audience = managers)
  audience    TEXT NOT NULL DEFAULT 'member' CHECK (audience IN ('member', 'managers')),
  target_type TEXT,
  target_id   TEXT,
  title       TEXT NOT NULL,
  body        TEXT NOT NULL DEFAULT '',
  payload     TEXT NOT NULL,                 -- JSON: options / draft items
  evidence    TEXT NOT NULL DEFAULT '[]',    -- JSON: [{id, label}] records the suggestion is based on
  model       TEXT NOT NULL DEFAULT '',      -- '' for rule-based, e.g. 'KRAFTON Raon · raon-1-mini'
  status      TEXT NOT NULL DEFAULT 'proposed' CHECK (status IN ('proposed', 'applied', 'edited', 'dismissed', 'expired')),
  chosen      TEXT,                          -- option id that was applied
  result      TEXT,                          -- JSON: ids created / changed
  version     INTEGER NOT NULL DEFAULT 1,
  created_at  TEXT NOT NULL,
  decided_by  TEXT,
  decided_at  TEXT
);
CREATE INDEX ai_suggestions_inbox ON ai_suggestions(status, recipient, audience);

-- Kinds managers have switched on (all on by default) and kinds a member muted.
ALTER TABLE workspace ADD COLUMN suggestion_kinds TEXT NOT NULL DEFAULT '["stalled","overdue","meeting_tasks","weekly_brief"]';
ALTER TABLE members ADD COLUMN muted_suggestions TEXT NOT NULL DEFAULT '[]';
