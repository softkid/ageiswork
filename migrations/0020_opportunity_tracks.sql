-- v4 F8 · a workspace's applications to hackathons / programs (docs/PRD-v4.md). Workspace schema.
CREATE TABLE opportunity_tracks (
  id          TEXT PRIMARY KEY,
  ref         TEXT NOT NULL,                    -- opportunities.id or "catalog:<id>" or "custom:<uuid>"
  title       TEXT NOT NULL,
  url         TEXT NOT NULL DEFAULT '',
  kind        TEXT NOT NULL DEFAULT 'hackathon',
  deadline    TEXT,
  status      TEXT NOT NULL DEFAULT 'interested',  -- interested | preparing | submitted | won | lost | dropped
  notes       TEXT NOT NULL DEFAULT '',
  application TEXT NOT NULL DEFAULT '',          -- draft submission text
  lang        TEXT NOT NULL DEFAULT 'en',
  created_by  TEXT NOT NULL,
  version     INTEGER NOT NULL DEFAULT 1,
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);
CREATE UNIQUE INDEX opportunity_tracks_ref ON opportunity_tracks(ref);
CREATE TABLE opportunity_prefs (
  id      TEXT PRIMARY KEY,                       -- 'main'
  themes  TEXT NOT NULL DEFAULT '[]',             -- JSON [theme] the team cares about
  online_only INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);
