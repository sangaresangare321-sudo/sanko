-- Candidate migration only. Do not apply until migration history is reconciled and reviewed.
-- The table was introduced after the earlier global grant cleanup migration.
REVOKE TRUNCATE, REFERENCES, TRIGGER
ON TABLE public.moderation_appeals
FROM authenticated;
