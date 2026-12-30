\set ON_ERROR_STOP on

create role service_role nologin;

alter default privileges for role postgres in schema public
  grant execute on functions to anon, authenticated, service_role;

\ir ../migrations/20261230120426_revoke_public_function_default_execute.sql

create function public.__sanness_default_execute_probe()
returns integer
language sql
as $$ select 1 $$;

do $$
begin
  if has_function_privilege('anon','public.__sanness_default_execute_probe()','EXECUTE')
     or has_function_privilege('authenticated','public.__sanness_default_execute_probe()','EXECUTE') then
    raise exception 'New public functions must not be executable by anon or authenticated by default';
  end if;
  if has_function_privilege('service_role','public.__sanness_default_execute_probe()','EXECUTE') is not true then
    raise exception 'service_role should retain its explicit default execute grant';
  end if;
end;
$$;

drop function public.__sanness_default_execute_probe();
