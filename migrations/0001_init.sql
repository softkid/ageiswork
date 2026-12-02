-- Gentle Six workspace on Cloudflare D1 (SQLite)
-- Single-workspace deployment. Business rules live in the Worker (src/rpc/*),
-- so flexible record bodies are stored as JSON text with indexed key columns.

PRAGMA foreign_keys = ON;

-- ───────────── Auth ─────────────
CREATE TABLE auth_users (
  id                 TEXT PRIMARY KEY,
  email              TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash      TEXT NOT NULL,
  email_confirmed_at TEXT,
  signup_status      TEXT NOT NULL DEFAULT 'pending' CHECK (signup_status IN ('pending','active','rejected')),
  created_at         TEXT NOT NULL,
  updated_at         TEXT NOT NULL
);

CREATE TABLE auth_tokens (
  token_hash  TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES auth_users(id) ON DELETE CASCADE,
  kind        TEXT NOT NULL CHECK (kind IN ('refresh','confirm','recovery')),
  session_id  TEXT,
  expires_at  INTEGER NOT NULL,
  used_at     INTEGER,
  created_at  INTEGER NOT NULL
);
CREATE INDEX auth_tokens_user ON auth_tokens(user_id, kind);

CREATE TABLE auth_attempts (
  key         TEXT NOT NULL,
  at          INTEGER NOT NULL
);
CREATE INDEX auth_attempts_key ON auth_attempts(key, at);

-- ───────────── Workspace ─────────────
CREATE TABLE workspace (
  id                       TEXT PRIMARY KEY CHECK (id = 'main'),
  title                    TEXT NOT NULL,
  brand                    TEXT NOT NULL,
  timezone                 TEXT NOT NULL DEFAULT 'Asia/Seoul',
  members_confirm_decisions INTEGER NOT NULL DEFAULT 0,
  version                  INTEGER NOT NULL DEFAULT 1,
  updated_at               TEXT NOT NULL
);
INSERT INTO workspace (id, title, brand, updated_at) VALUES ('main', '신사의 끝에서', 'GENTLE SIX', datetime('now'));

CREATE TABLE members (
  id            TEXT PRIMARY KEY,
  auth_user_id  TEXT UNIQUE REFERENCES auth_users(id) ON DELETE SET NULL,
  email         TEXT COLLATE NOCASE,
  name          TEXT NOT NULL,
  position      TEXT NOT NULL DEFAULT '',
  access_role   TEXT NOT NULL DEFAULT 'member' CHECK (access_role IN ('owner','admin','member')),
  active        INTEGER NOT NULL DEFAULT 0,
  operations    TEXT NOT NULL DEFAULT '[]',
  development   TEXT NOT NULL DEFAULT '[]',
  version       INTEGER NOT NULL DEFAULT 1,
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL
);
CREATE UNIQUE INDEX members_email_uq ON members(email) WHERE email IS NOT NULL AND email <> '';

CREATE TABLE parts (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL UNIQUE,
  sort_order  INTEGER NOT NULL DEFAULT 0,
  active      INTEGER NOT NULL DEFAULT 1,
  version     INTEGER NOT NULL DEFAULT 1,
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);
INSERT INTO parts (id, name, sort_order, created_at, updated_at) VALUES
  ('p0','기획',0,datetime('now'),datetime('now')),
  ('p1','레벨',1,datetime('now'),datetime('now')),
  ('p2','프로그래밍',2,datetime('now'),datetime('now')),
  ('p3','사운드',3,datetime('now'),datetime('now')),
  ('p4','UI',4,datetime('now'),datetime('now')),
  ('p5','애니',5,datetime('now'),datetime('now')),
  ('p6','아트',6,datetime('now'),datetime('now')),
  ('p7','운영',7,datetime('now'),datetime('now'));

-- 업무 기록 (태스크, 주요 결정, 이슈, 회의록, 주간 요약, 스크럼 기록 ...)
CREATE TABLE records (
  id          TEXT PRIMARY KEY,
  kind        TEXT NOT NULL,
  week        TEXT,
  series      TEXT NOT NULL,
  data        TEXT NOT NULL,          -- JSON body (title, status, person, meeting ...)
  version     INTEGER NOT NULL DEFAULT 1,
  created_by  TEXT NOT NULL,
  created_at  TEXT NOT NULL,
  updated_by  TEXT NOT NULL,
  updated_at  TEXT NOT NULL,
  deleted_at  TEXT,
  deleted_by  TEXT
);
CREATE INDEX records_week ON records(week) WHERE deleted_at IS NULL;
CREATE INDEX records_kind ON records(kind);

CREATE TABLE record_history (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  record_id       TEXT NOT NULL,
  action          TEXT NOT NULL,
  actor           TEXT NOT NULL,
  happened_at     TEXT NOT NULL,
  before_payload  TEXT
);
CREATE INDEX record_history_record ON record_history(record_id);

CREATE TABLE milestones (
  id            TEXT PRIMARY KEY,
  round_no      INTEGER NOT NULL UNIQUE,
  title         TEXT NOT NULL,
  due_on        TEXT NOT NULL,
  completed_on  TEXT,
  outcome       TEXT NOT NULL DEFAULT 'pending' CHECK (outcome IN ('pending','met','not_met')),
  goal          TEXT NOT NULL DEFAULT '',
  version       INTEGER NOT NULL DEFAULT 1,
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL
);

CREATE TABLE milestone_history (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  milestone_id  TEXT NOT NULL,
  actor         TEXT NOT NULL,
  happened_at   TEXT NOT NULL,
  before        TEXT,
  after         TEXT NOT NULL
);

-- 배치 작업 중복 방지
CREATE TABLE request_log (
  request_id  TEXT PRIMARY KEY,
  actor       TEXT NOT NULL,
  result      TEXT,
  created_at  TEXT NOT NULL
);

-- ───────────── Daily scrum ─────────────
CREATE TABLE scrum_entries (
  id          TEXT PRIMARY KEY,
  day         TEXT NOT NULL,
  member_id   TEXT NOT NULL,
  phase       TEXT NOT NULL CHECK (phase IN ('morning','evening')),
  status      TEXT NOT NULL CHECK (status IN ('draft','submitted')),
  content     TEXT NOT NULL,
  profile     TEXT NOT NULL,
  version     INTEGER NOT NULL DEFAULT 1,
  created_by  TEXT NOT NULL,
  created_at  TEXT NOT NULL,
  updated_by  TEXT NOT NULL,
  updated_at  TEXT NOT NULL,
  UNIQUE (day, member_id, phase)
);
CREATE INDEX scrum_entries_day ON scrum_entries(day);

CREATE TABLE scrum_shared (
  id          TEXT PRIMARY KEY,
  day         TEXT NOT NULL,
  kind        TEXT NOT NULL CHECK (kind IN ('agenda','issue')),
  title       TEXT NOT NULL,
  note        TEXT NOT NULL DEFAULT '',
  url         TEXT NOT NULL DEFAULT '',
  task_id     TEXT,
  resolved    INTEGER NOT NULL DEFAULT 0,
  version     INTEGER NOT NULL DEFAULT 1,
  created_by  TEXT NOT NULL,
  created_at  TEXT NOT NULL,
  updated_by  TEXT NOT NULL,
  updated_at  TEXT NOT NULL,
  deleted_at  TEXT
);

CREATE TABLE scrum_settings (
  id             TEXT PRIMARY KEY CHECK (id = 'main'),
  guidance       TEXT NOT NULL,
  morning_start  TEXT NOT NULL DEFAULT '09:00:00',
  morning_end    TEXT NOT NULL DEFAULT '10:30:00',
  evening_start  TEXT NOT NULL DEFAULT '17:00:00',
  evening_end    TEXT NOT NULL DEFAULT '19:00:00',
  version        INTEGER NOT NULL DEFAULT 1,
  updated_at     TEXT NOT NULL
);
INSERT INTO scrum_settings (id, guidance, updated_at) VALUES ('main',
  '오전에는 오늘의 목표를, 오후에는 목표 달성 여부와 내일의 목표를 작성해 주세요.', datetime('now'));

CREATE TABLE scrum_history (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  topic       TEXT NOT NULL CHECK (topic IN ('daily','shared','settings')),
  entity      TEXT NOT NULL,
  actor       TEXT NOT NULL,
  changed_at  TEXT NOT NULL,
  version     INTEGER NOT NULL,
  before      TEXT,
  after       TEXT
);
CREATE INDEX scrum_history_entity ON scrum_history(topic, entity);

-- ───────────── Finance ─────────────
CREATE TABLE finance_settings (
  id            TEXT PRIMARY KEY CHECK (id = 'main'),
  total         INTEGER NOT NULL DEFAULT 0,
  allocations   TEXT NOT NULL DEFAULT '{"game_assets":0,"production_tools":0,"learning":0,"testing_operations":0,"reserve":0}',
  policy        TEXT NOT NULL DEFAULT '',
  reminder_days INTEGER NOT NULL DEFAULT 14,
  version       INTEGER NOT NULL DEFAULT 1,
  updated_at    TEXT NOT NULL
);
INSERT INTO finance_settings (id, updated_at) VALUES ('main', datetime('now'));

CREATE TABLE finance_roles (
  member_id   TEXT PRIMARY KEY,
  granted_by  TEXT NOT NULL,
  granted_at  TEXT NOT NULL
);

CREATE TABLE finance_rounds (
  id            TEXT PRIMARY KEY,
  round_no      INTEGER NOT NULL UNIQUE,
  amount        INTEGER NOT NULL CHECK (amount > 0),
  scheduled_on  TEXT,
  received_on   TEXT,
  status        TEXT NOT NULL CHECK (status IN ('scheduled','paid')),
  version       INTEGER NOT NULL DEFAULT 1,
  updated_at    TEXT NOT NULL
);

CREATE TABLE finance_purchases (
  id          TEXT PRIMARY KEY,
  status      TEXT NOT NULL,
  data        TEXT NOT NULL,          -- JSON (title, estimate, actual, applicant ...)
  version     INTEGER NOT NULL DEFAULT 1,
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);

CREATE TABLE finance_subscriptions (
  id          TEXT PRIMARY KEY,       -- = seed purchase id
  data        TEXT NOT NULL,
  version     INTEGER NOT NULL DEFAULT 1,
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);

CREATE TABLE finance_receipts (
  id            TEXT PRIMARY KEY,
  purchase_id   TEXT NOT NULL,
  filename      TEXT NOT NULL,
  mime          TEXT NOT NULL,
  storage_path  TEXT NOT NULL UNIQUE, -- R2 key
  replaces      TEXT,
  uploaded_by   TEXT NOT NULL,
  created_at    TEXT NOT NULL,
  committed_at  TEXT,
  removed_at    TEXT,
  removed_by    TEXT,
  remove_reason TEXT
);
CREATE INDEX finance_receipts_purchase ON finance_receipts(purchase_id);

CREATE TABLE finance_events (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  purchase_id  TEXT NOT NULL,
  action       TEXT NOT NULL,
  actor        TEXT NOT NULL,
  occurred_at  TEXT NOT NULL,
  detail       TEXT NOT NULL DEFAULT '{}'
);
CREATE INDEX finance_events_purchase ON finance_events(purchase_id);

CREATE TABLE finance_purge_log (
  id                 INTEGER PRIMARY KEY AUTOINCREMENT,
  former_purchase_id TEXT NOT NULL,
  actor              TEXT NOT NULL,
  occurred_at        TEXT NOT NULL,
  detail             TEXT NOT NULL
);
