-- New public functions must explicitly grant RPC execution to intended API roles.
alter default privileges for role postgres in schema public
  revoke execute on functions from public, anon, authenticated;
