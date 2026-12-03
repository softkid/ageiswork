-- V3.1 · investor update (docs/PRD-v3.md F9): read-only links without login. The published text is
-- stored as it was shared (a snapshot); only the SHA-256 of the link token is kept.
CREATE TABLE share_links (
  id          TEXT PRIMARY KEY,
  token_hash  TEXT NOT NULL UNIQUE,
  kind        TEXT NOT NULL CHECK (kind IN ('investor_update')),
  title       TEXT NOT NULL,
  body        TEXT NOT NULL,
  created_by  TEXT NOT NULL,
  created_at  TEXT NOT NULL,
  expires_at  TEXT NOT NULL,
  revoked_at  TEXT,
  views       INTEGER NOT NULL DEFAULT 0,
  last_viewed_at TEXT
);
