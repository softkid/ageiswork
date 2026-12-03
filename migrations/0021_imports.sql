-- v4 F9 · import from other tools (docs/PRD-v4.md F9). Workspace schema.
-- The source tool is only read; what Pulse creates is linked here so a re-import skips what is
-- already in, and an import can be undone (only rows nobody changed since).
CREATE TABLE imports (
  id          TEXT PRIMARY KEY,
  source      TEXT NOT NULL,              -- jira, trello, asana, linear, github, notion, clickup, monday, table
  via         TEXT NOT NULL DEFAULT 'file' CHECK (via IN ('file', 'connect')),
  label       TEXT NOT NULL DEFAULT '',   -- file name / board / repo
  status      TEXT NOT NULL DEFAULT 'staged' CHECK (status IN ('staged', 'done', 'undone')),
  item_count  INTEGER NOT NULL DEFAULT 0,
  summary     TEXT NOT NULL DEFAULT '{}', -- JSON counts
  created_by  TEXT NOT NULL,
  created_at  TEXT NOT NULL,
  finished_at TEXT,
  undone_at   TEXT
);
CREATE INDEX imports_created ON imports(created_at);

CREATE TABLE import_links (
  import_id   TEXT NOT NULL REFERENCES imports(id),
  source_key  TEXT NOT NULL,              -- "jira:ABC-12", "part:jira:Backend", "milestone:…", "person:…"
  entity      TEXT NOT NULL CHECK (entity IN ('record', 'part', 'milestone', 'member')),
  entity_id   TEXT NOT NULL,
  created_at  TEXT NOT NULL,
  PRIMARY KEY (source_key, entity)
);
CREATE INDEX import_links_import ON import_links(import_id);
