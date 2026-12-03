-- v4 F8b · launch kit (docs/PRD-v4.md F8b). Workspace schema.
-- Drafts built from the records (investor e-mail, business plan, IR deck) and the investors the team
-- adds one by one; each e-mail goes to one investor with an opt-out link. No bulk lists.
CREATE TABLE launch_docs (
  id          TEXT PRIMARY KEY,                -- email | plan | ir (one of each per workspace)
  lang        TEXT NOT NULL DEFAULT 'en',      -- en | ko
  title       TEXT NOT NULL DEFAULT '',
  subject     TEXT NOT NULL DEFAULT '',        -- e-mail subject
  body        TEXT NOT NULL DEFAULT '',        -- e-mail body / business plan / IR script
  slides      TEXT NOT NULL DEFAULT '[]',      -- IR deck: JSON [{ title, bullets, notes }]
  source      TEXT NOT NULL DEFAULT 'facts',   -- facts | ai | edited
  updated_by  TEXT NOT NULL,
  version     INTEGER NOT NULL DEFAULT 1,
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);
CREATE TABLE investors (
  id            TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  email         TEXT NOT NULL,
  firm          TEXT NOT NULL DEFAULT '',
  note          TEXT NOT NULL DEFAULT '',
  stage         TEXT NOT NULL DEFAULT 'new',   -- new | contacted | meeting | passed | invested
  optout_token  TEXT NOT NULL,                 -- opt-out link (/optout/<token>)
  opted_out_at  TEXT,
  last_sent_at  TEXT,
  sends         INTEGER NOT NULL DEFAULT 0,
  archived_at   TEXT,
  created_by    TEXT NOT NULL,
  version       INTEGER NOT NULL DEFAULT 1,
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL
);
CREATE UNIQUE INDEX investors_email ON investors(email) WHERE archived_at IS NULL;
CREATE UNIQUE INDEX investors_optout ON investors(optout_token);
CREATE TABLE investor_sends (
  id           TEXT PRIMARY KEY,
  investor_id  TEXT NOT NULL,
  subject      TEXT NOT NULL,
  status       TEXT NOT NULL,                  -- sent | failed
  error        TEXT NOT NULL DEFAULT '',
  sent_by      TEXT NOT NULL,
  sent_at      TEXT NOT NULL
);
CREATE INDEX investor_sends_investor ON investor_sends(investor_id, sent_at);
