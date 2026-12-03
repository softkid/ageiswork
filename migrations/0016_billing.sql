-- Sysnal Pulse billing with Polar (docs/PRD-pulse.md P3). D1 only (platform registry).
-- One Polar customer per workspace (external_customer_id = workspace id), seat-based subscription.
ALTER TABLE workspaces ADD COLUMN plan_interval TEXT;                 -- 'month' | 'year'
ALTER TABLE workspaces ADD COLUMN subscription_status TEXT;           -- Polar SubscriptionStatus
ALTER TABLE workspaces ADD COLUMN polar_subscription_id TEXT;
ALTER TABLE workspaces ADD COLUMN polar_customer_id TEXT;
ALTER TABLE workspaces ADD COLUMN seats INTEGER;
ALTER TABLE workspaces ADD COLUMN current_period_end TEXT;
ALTER TABLE workspaces ADD COLUMN cancel_at_period_end INTEGER NOT NULL DEFAULT 0;
ALTER TABLE workspaces ADD COLUMN billing_updated_at TEXT;           -- subscription.modified_at of the last applied event

-- Webhook deliveries already processed (Standard Webhooks webhook-id), for replay protection.
CREATE TABLE billing_events (
  webhook_id   TEXT PRIMARY KEY,
  type         TEXT NOT NULL,
  workspace_id TEXT,
  received_at  TEXT NOT NULL
);
