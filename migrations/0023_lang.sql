-- v4 · English push notifications and public pages (docs/PRD-pulse.md P4). Workspace schema.
-- Each device keeps the language its app runs in; a share page keeps the language it was published in.
ALTER TABLE push_subscriptions ADD COLUMN lang TEXT NOT NULL DEFAULT 'ko';
ALTER TABLE share_links ADD COLUMN lang TEXT NOT NULL DEFAULT 'ko';
