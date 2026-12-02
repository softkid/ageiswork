-- V2: first-run workspace setup + configurable evidence policy (docs/PRD-v2.md F1, F5)

ALTER TABLE workspace ADD COLUMN setup_at TEXT;
ALTER TABLE workspace ADD COLUMN evidence_policy TEXT NOT NULL DEFAULT 'important'
  CHECK (evidence_policy IN ('strict', 'important', 'off'));

-- Existing deployments that already hold members or records keep working as before:
-- treat them as set up and keep the V1 (strict) evidence rule.
UPDATE workspace
   SET setup_at = updated_at,
       evidence_policy = 'strict'
 WHERE id = 'main'
   AND (EXISTS (SELECT 1 FROM members) OR EXISTS (SELECT 1 FROM records));

-- Fresh deployments: drop the example brand seeded by 0001 so the owner starts from neutral
-- placeholders; the setup wizard asks for the real project / team names.
UPDATE workspace
   SET title = '새 프로젝트',
       brand = '새 팀'
 WHERE id = 'main' AND setup_at IS NULL;
