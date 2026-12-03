-- V3.3 · UI templates (docs/PRD-v3.md F16). The manager picks a template for the admin console
-- and (optionally a different one) for member pages, and decides whether members may pick their
-- own. Existing teams keep the original look ('rose'); new workspaces start on 'business'.
ALTER TABLE workspace ADD COLUMN theme TEXT NOT NULL DEFAULT 'rose';
ALTER TABLE workspace ADD COLUMN member_theme TEXT NOT NULL DEFAULT '';
ALTER TABLE workspace ADD COLUMN theme_personal INTEGER NOT NULL DEFAULT 1;
