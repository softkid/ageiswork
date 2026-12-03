-- Sysnal Pulse platform registry (docs/PRD-pulse.md P2). D1 = platform database:
-- auth accounts, the workspace registry and who belongs where. Each new workspace keeps its own
-- data in a Durable Object (SQLite). The original single-team data stays in this D1 database
-- and is registered as workspace 'main' (storage = 'legacy').

CREATE TABLE workspaces (
  id             TEXT PRIMARY KEY,
  storage        TEXT NOT NULL DEFAULT 'do' CHECK (storage IN ('do','legacy')),
  name           TEXT NOT NULL DEFAULT '',
  brand          TEXT NOT NULL DEFAULT '',
  preset         TEXT NOT NULL DEFAULT '',
  owner_user_id  TEXT,
  owner_email    TEXT NOT NULL DEFAULT '',
  owner_name     TEXT NOT NULL DEFAULT '',
  status         TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','suspended')),
  plan           TEXT NOT NULL DEFAULT 'trial',
  trial_ends_at  TEXT,
  member_count   INTEGER NOT NULL DEFAULT 0,
  record_count   INTEGER NOT NULL DEFAULT 0,
  milestone_count INTEGER NOT NULL DEFAULT 0,
  setup_at       TEXT,
  last_active_at TEXT,
  created_at     TEXT NOT NULL,
  updated_at     TEXT NOT NULL
);
CREATE INDEX workspaces_created ON workspaces(created_at DESC);

-- Mirror of each workspace's member list, used to route a signed-in user to their workspaces.
-- A row matches by user_id (linked seat) or by e-mail (seat pre-registered by a manager).
CREATE TABLE workspace_users (
  workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  member_id    TEXT NOT NULL,
  user_id      TEXT,
  email        TEXT NOT NULL DEFAULT '',
  role         TEXT NOT NULL,
  active       INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (workspace_id, member_id)
);
CREATE INDEX workspace_users_user ON workspace_users(user_id);
CREATE INDEX workspace_users_email ON workspace_users(email);

-- Which sign-ups show up in the original team's approval queue. Existing accounts keep it;
-- new accounts only get it while the deployment runs as a single team (TENANCY != 'multi').
ALTER TABLE auth_users ADD COLUMN signup_workspace TEXT;
UPDATE auth_users SET signup_workspace = 'main';
