-- Keep future public tables on row-level CRUD only for API roles.
-- Existing tables are handled by explicit, versioned grants/revokes.
alter default privileges for role postgres in schema public
  revoke truncate, references, trigger, maintain on tables from anon, authenticated;

alter default privileges for role supabase_admin in schema public
  revoke truncate, references, trigger, maintain on tables from anon, authenticated;
