-- Remove unnecessary table-level DDL privileges from authenticated clients.
-- This does not alter RLS, rows, or ordinary CRUD privileges.
REVOKE TRUNCATE, REFERENCES, TRIGGER
ON TABLE public.moderation_appeals
FROM authenticated;
