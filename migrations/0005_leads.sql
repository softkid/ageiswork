-- V3.0 F5: part leads. A member with lead_parts can edit tasks and confirm decisions in those parts.
-- (access_role stays owner/admin/member; "lead" is derived from a non-empty lead_parts list.)
ALTER TABLE members ADD COLUMN lead_parts TEXT NOT NULL DEFAULT '[]';
