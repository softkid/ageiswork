-- V3 · 리드와 DRI (docs/PRD-v3.md F5).
-- A lead is a member with lead_parts: they may confirm decisions and edit records in those
-- parts. Milestones, budget and team settings stay manager-only. (access_role keeps its
-- owner/admin/member CHECK — rebuilding the members table on D1 is avoided on purpose.)
ALTER TABLE members ADD COLUMN lead_parts TEXT NOT NULL DEFAULT '[]';
-- DRI (최종 책임자) lives in the record JSON body (`dri`); empty = the assignee.
