\set ON_ERROR_STOP on

-- This test runs against an isolated PostgreSQL 17 service in GitHub Actions.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    CREATE ROLE authenticated NOLOGIN;
  END IF;
END
$$;

CREATE TABLE public.moderation_appeals (id bigint generated always as identity primary key);
GRANT SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER
ON TABLE public.moderation_appeals TO authenticated;

\ir ../migrations/20261229110000_revoke_moderation_appeal_ddl_privileges.sql

DO $$
BEGIN
  IF has_table_privilege('authenticated', 'public.moderation_appeals', 'SELECT') IS NOT TRUE
     OR has_table_privilege('authenticated', 'public.moderation_appeals', 'INSERT') IS NOT TRUE
     OR has_table_privilege('authenticated', 'public.moderation_appeals', 'UPDATE') IS NOT TRUE
     OR has_table_privilege('authenticated', 'public.moderation_appeals', 'DELETE') IS NOT TRUE THEN
    RAISE EXCEPTION 'Expected authenticated CRUD privileges to remain';
  END IF;
  IF has_table_privilege('authenticated', 'public.moderation_appeals', 'TRUNCATE')
     OR has_table_privilege('authenticated', 'public.moderation_appeals', 'REFERENCES')
     OR has_table_privilege('authenticated', 'public.moderation_appeals', 'TRIGGER') THEN
    RAISE EXCEPTION 'Unexpected DDL privilege remains for authenticated';
  END IF;
END
$$;
