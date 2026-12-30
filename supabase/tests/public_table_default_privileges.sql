\set ON_ERROR_STOP on

-- anon and authenticated are created by the preceding moderation_appeals_privileges.sql test.
alter default privileges for role postgres in schema public
  grant select, insert, update, delete, truncate, references, trigger, maintain on tables to anon, authenticated;

\ir ../migrations/20261230130000_revoke_public_table_default_ddl_privileges.sql

create table public.created_by_postgres (id bigint generated always as identity primary key);

do $$
declare
  api_role text;
begin
  foreach api_role in array array['anon','authenticated'] loop
    if has_table_privilege(api_role,'public.created_by_postgres','SELECT') is not true
       or has_table_privilege(api_role,'public.created_by_postgres','INSERT') is not true
       or has_table_privilege(api_role,'public.created_by_postgres','UPDATE') is not true
       or has_table_privilege(api_role,'public.created_by_postgres','DELETE') is not true then
      raise exception 'Expected CRUD defaults for %',api_role;
    end if;
    if has_table_privilege(api_role,'public.created_by_postgres','TRUNCATE')
       or has_table_privilege(api_role,'public.created_by_postgres','REFERENCES')
       or has_table_privilege(api_role,'public.created_by_postgres','TRIGGER')
       or has_table_privilege(api_role,'public.created_by_postgres','MAINTAIN') then
      raise exception 'Unexpected DDL/maintenance default for %',api_role;
    end if;
  end loop;
end;
$$;
