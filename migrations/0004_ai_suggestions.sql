-- V3 · AI 제안함 (docs/PRD-v3.md F3): AI or rules propose, a person applies / edits / dismisses.
-- Nothing in here changes a record by itself; applying goes through the normal save path
-- and leaves audit history with `via` = suggestion id.
CREATE TABLE ai_suggestions (
  id           TEXT PRIMARY KEY,
  kind         TEXT NOT NULL CHECK (kind IN ('stalled', 'meeting_followup', 'checkin_carry')),
  target_type  TEXT NOT NULL CHECK (target_type IN ('record', 'scrum')),
  target_id    TEXT NOT NULL,
  recipient    TEXT NOT NULL,              -- members.id
  dedupe       TEXT NOT NULL,              -- one suggestion per trigger (e.g. task + version)
  payload      TEXT NOT NULL,              -- JSON: the proposed change
  evidence     TEXT NOT NULL DEFAULT '[]', -- JSON: [{ type, id, title, why }]
  model        TEXT NOT NULL,              -- 'rule' or the AI model label
  status       TEXT NOT NULL DEFAULT 'proposed' CHECK (status IN ('proposed', 'applied', 'edited', 'dismissed', 'expired')),
  result       TEXT,                       -- JSON: what applying did (choice, created / changed ids)
  created_at   TEXT NOT NULL,
  decided_by   TEXT,
  decided_at   TEXT
);
CREATE UNIQUE INDEX ai_suggestions_dedupe ON ai_suggestions(dedupe);
CREATE INDEX ai_suggestions_inbox ON ai_suggestions(recipient, status);
CREATE INDEX ai_suggestions_target ON ai_suggestions(target_id);

-- Managers switch suggestion kinds on/off and may keep data away from KRAFTON Raon.
ALTER TABLE workspace ADD COLUMN ai_kinds TEXT NOT NULL DEFAULT '{"stalled":true,"meeting_followup":true,"checkin_carry":true}';
ALTER TABLE workspace ADD COLUMN ai_provider TEXT NOT NULL DEFAULT 'auto' CHECK (ai_provider IN ('auto', 'workers'));
-- Members can stop seeing a kind ("이런 제안은 그만 보기").
ALTER TABLE members ADD COLUMN ai_muted TEXT NOT NULL DEFAULT '[]';

-- Audit: which suggestion an applied change came from.
ALTER TABLE record_history ADD COLUMN via TEXT;
ALTER TABLE scrum_history ADD COLUMN via TEXT;
