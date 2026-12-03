-- v4 · product stages and AI market feedback (docs/PRD-v4.md F4-F6). Workspace schema.
CREATE TABLE products (
  id           TEXT PRIMARY KEY,
  title        TEXT NOT NULL,
  stage        TEXT NOT NULL DEFAULT 'mvp',     -- mvp | beta | product
  summary      TEXT NOT NULL DEFAULT '',        -- what it is, key features
  target       TEXT NOT NULL DEFAULT '',        -- target customer / market
  url          TEXT NOT NULL DEFAULT '',        -- demo, store page, build
  market_notes TEXT NOT NULL DEFAULT '',        -- competitors, numbers, links the team knows now
  direction    TEXT NOT NULL DEFAULT '',        -- the direction the team chose
  archived_at  TEXT,
  created_by   TEXT NOT NULL,
  version      INTEGER NOT NULL DEFAULT 1,
  created_at   TEXT NOT NULL,
  updated_at   TEXT NOT NULL
);
CREATE TABLE product_feedback (
  id          TEXT PRIMARY KEY,
  product_id  TEXT NOT NULL,
  stage       TEXT NOT NULL,
  data        TEXT NOT NULL,                    -- JSON: summary, verdict, market, strengths, risks, recommendations, next_stage
  decisions   TEXT NOT NULL DEFAULT '{}',       -- JSON { "<recommendation index>": { state: accepted | closed, by, at } }
  model       TEXT NOT NULL DEFAULT '',
  created_by  TEXT NOT NULL,
  created_at  TEXT NOT NULL
);
CREATE INDEX product_feedback_product ON product_feedback(product_id, created_at);
-- Topics the team decided against: never raised again by the AI (filtered server-side too).
CREATE TABLE product_closed_topics (
  id          TEXT PRIMARY KEY,
  topic       TEXT NOT NULL,
  detail      TEXT NOT NULL DEFAULT '',
  reason      TEXT NOT NULL DEFAULT '',
  product_id  TEXT,
  created_by  TEXT NOT NULL,
  created_at  TEXT NOT NULL
);
