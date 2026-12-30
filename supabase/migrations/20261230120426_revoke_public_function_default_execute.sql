-- New public functions must explicitly grant RPC execution to intended API roles.
-- PostgreSQL's built-in PUBLIC EXECUTE default is global, so revoke it globally.
alter default privileges for role postgres
  revoke execute on functions from public;

-- Supabase also grants EXECUTE to API roles through schema-specific defaults.
alter default privileges for role postgres in schema public
  revoke execute on functions from anon, authenticated;
