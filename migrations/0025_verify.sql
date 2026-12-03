-- v5 F2 · verifiable export (docs/PRD-v5.md). A member's export can carry a public, read-only, expiring
-- verification page. Only the token's SHA-256 is kept; the exported records' references and hashes are
-- stored as they were at export time. A manager can endorse the page ("Confirmed by …").
CREATE TABLE verify_links (
  id            TEXT PRIMARY KEY,
  token_hash    TEXT NOT NULL UNIQUE,
  member_id     TEXT NOT NULL,
  member_name   TEXT NOT NULL,
  position      TEXT NOT NULL DEFAULT '',
  period        TEXT NOT NULL DEFAULT '',
  items         TEXT NOT NULL,
  lang          TEXT NOT NULL DEFAULT 'en',
  created_at    TEXT NOT NULL,
  expires_at    TEXT NOT NULL,
  revoked_at    TEXT,
  endorsed_by   TEXT,
  endorsed_name TEXT,
  endorsed_at   TEXT,
  views         INTEGER NOT NULL DEFAULT 0,
  last_viewed_at TEXT
);
CREATE INDEX verify_links_member ON verify_links(member_id, created_at);
ALTER TABLE exports ADD COLUMN link_id TEXT;
