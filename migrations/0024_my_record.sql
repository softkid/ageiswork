-- v5 F1 + F3 · My record and export policy (docs/PRD-v5.md). Workspace schema.
-- export_policy: what members may export — meetings: none | attended | all, names: hide | show
-- (other members' names in history and co-owners). Records can opt out with data.keepPrivate.
ALTER TABLE workspace ADD COLUMN export_policy TEXT NOT NULL DEFAULT '{"meetings":"attended","names":"hide"}';
CREATE TABLE exports (
  id          TEXT PRIMARY KEY,
  member_id   TEXT NOT NULL,
  created_at  TEXT NOT NULL,
  item_count  INTEGER NOT NULL,
  formats     TEXT NOT NULL,            -- comma list: pdf, md, html, csv
  filters     TEXT NOT NULL DEFAULT '{}'
);
CREATE INDEX exports_member ON exports(member_id, created_at);
