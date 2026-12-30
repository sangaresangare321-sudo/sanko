-- Keep future public tables created by the migration role on row-level CRUD only.
-- Supabase-managed supabase_admin defaults are not modifiable by the project postgres role.
alter default privileges for role postgres in schema public
  revoke truncate, references, trigger, maintain on tables from anon, authenticated;
