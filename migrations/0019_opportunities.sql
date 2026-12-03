-- v4 F8 · global opportunity feed (docs/PRD-v4.md). Platform D1 only (shared by every workspace):
-- live hackathon listings synced from public sources. Workspace tracking lives in 0020.
CREATE TABLE opportunities (
  id            TEXT PRIMARY KEY,               -- "<source>:<external id>"
  source        TEXT NOT NULL,                  -- devpost | …
  kind          TEXT NOT NULL,                  -- hackathon | accelerator | crowdfunding | competition
  title         TEXT NOT NULL,
  url           TEXT NOT NULL,
  organizer     TEXT NOT NULL DEFAULT '',
  location      TEXT NOT NULL DEFAULT '',
  online        INTEGER NOT NULL DEFAULT 0,
  starts_on     TEXT,
  ends_on       TEXT,                           -- submission deadline (YYYY-MM-DD)
  period        TEXT NOT NULL DEFAULT '',       -- as shown by the source
  prize         TEXT NOT NULL DEFAULT '',
  themes        TEXT NOT NULL DEFAULT '[]',     -- JSON [name]
  image         TEXT NOT NULL DEFAULT '',
  registrations INTEGER NOT NULL DEFAULT 0,
  open_state    TEXT NOT NULL DEFAULT '',
  invite_only   INTEGER NOT NULL DEFAULT 0,
  fetched_at    TEXT NOT NULL
);
CREATE INDEX opportunities_ends ON opportunities(ends_on);
CREATE TABLE opportunity_sync (
  source     TEXT PRIMARY KEY,
  synced_at  TEXT NOT NULL,
  ok         INTEGER NOT NULL,
  count      INTEGER NOT NULL DEFAULT 0,
  error      TEXT NOT NULL DEFAULT ''
);
