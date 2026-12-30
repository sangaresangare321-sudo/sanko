\set ON_ERROR_STOP on

-- Verify default table privileges for both roles that create public application tables.
do $$
begin
  create role anon nologin;
exception when duplicate_object then null;
end;
$$;
do $$
begin
  create role authenticated nologin;
exception when duplicate_object then null;
end;
$$;
do $$
begin
  create role supabase_admin nologin;
exception when duplicate_object then null;
end;
$$;

grant create on schema public to supabase_admin;

alter default privileges for role postgres in schema public
  grant select, insert, update, delete, truncate, references, trigger, maintain on tables to anon, authenticated;
alter default privileges for role supabase_admin in schema public
  grant select, insert, update, delete, truncate, references, trigger, maintain on tables to anon, authenticated;

\ir ../migrations/20261230130000_revoke_public_table_default_ddl_privileges.sql

create table public.created_by_postgres (id bigint generated always as identity primary key);
set role supabase_admin;
create table public.created_by_supabase_admin (id bigint generated always as identity primary key);
reset role;

do $$
declare
  target text;
  api_role text;
begin
  foreach target in array array['public.created_by_postgres','public.created_by_supabase_admin'] loop
    foreach api_role in array array['anon','authenticated'] loop
      if has_table_privilege(api_role,target,'SELECT') is not true
         or has_table_privilege(api_role,target,'INSERT') is not true
         or has_table_privilege(api_role,target,'UPDATE') is not true
         or has_table_privilege(api_role,target,'DELETE') is not true then
        raise exception 'Expected CRUD defaults for % on %',api_role,target;
      end if;
      if has_table_privilege(api_role,target,'TRUNCATE')
         or has_table_privilege(api_role,target,'REFERENCES')
         or has_table_privilege(api_role,target,'TRIGGER')
         or has_table_privilege(api_role,target,'MAINTAIN') then
        raise exception 'Unexpected DDL/maintenance default for % on %',api_role,target;
      end if;
    end loop;
  end loop;
end;
$$;
