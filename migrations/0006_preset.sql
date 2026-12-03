-- V3.1 · team-type preset (docs/PRD-v3.md F6). Presets change wording, default parts, the milestone
-- template and which modules are on; the data model is the same. Existing teams keep today's
-- behaviour as 'game'.
ALTER TABLE workspace ADD COLUMN preset TEXT NOT NULL DEFAULT 'game';
