-- v5 F5 · project end and archive mode (docs/PRD-v5.md). D1 only (platform registry).
-- archived_at set: the workspace is read-only (reads, My record exports, the backup keep working);
-- it stays readable for 90 days, or as long as an Archive plan subscription is live.
ALTER TABLE workspaces ADD COLUMN archived_at TEXT;
ALTER TABLE workspaces ADD COLUMN archived_by TEXT;
