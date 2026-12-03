-- V3.5 · web push (docs/PRD-v3.md F21). One row per browser/device subscription. Members choose which
-- kinds they get (members.push_prefs, e.g. {"due": false}); push_sent de-duplicates digests.
CREATE TABLE push_subscriptions (
  id          TEXT PRIMARY KEY,
  member_id   TEXT NOT NULL,
  endpoint    TEXT NOT NULL UNIQUE,
  p256dh      TEXT NOT NULL,
  auth        TEXT NOT NULL,
  user_agent  TEXT NOT NULL DEFAULT '',
  failures    INTEGER NOT NULL DEFAULT 0,
  last_ok_at  TEXT,
  created_at  TEXT NOT NULL
);
CREATE INDEX push_subscriptions_member ON push_subscriptions(member_id);
ALTER TABLE members ADD COLUMN push_prefs TEXT NOT NULL DEFAULT '{}';
CREATE TABLE push_sent (
  member_id TEXT NOT NULL,
  key       TEXT NOT NULL,
  sent_at   TEXT NOT NULL,
  PRIMARY KEY (member_id, key)
);
