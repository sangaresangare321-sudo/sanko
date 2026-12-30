\set ON_ERROR_STOP on

-- This test runs against a fresh, isolated PostgreSQL 17 service in GitHub Actions.
CREATE ROLE anon NOLOGIN;
CREATE ROLE authenticated NOLOGIN;

CREATE TABLE public.moderation_appeals (id bigint generated always as identity primary key);
CREATE TABLE public.comment_reactions (id bigint generated always as identity primary key);
CREATE TABLE public.user_preferences (id bigint generated always as identity primary key);

GRANT SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN
ON TABLE public.moderation_appeals TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN
ON TABLE public.comment_reactions TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN
ON TABLE public.user_preferences TO authenticated;

\ir ../migrations/20261229082915_revoke_moderation_appeal_ddl_privileges.sql
\ir ../migrations/20261230113416_revoke_public_table_ddl_privileges.sql
\ir ../migrations/20261230115444_revoke_public_table_maintain_privileges.sql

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
     OR has_table_privilege('authenticated', 'public.moderation_appeals', 'TRIGGER')
     OR has_table_privilege('authenticated', 'public.moderation_appeals', 'MAINTAIN') THEN
    RAISE EXCEPTION 'Unexpected DDL privilege remains for authenticated';
  END IF;
END
$$;

DO $$
BEGIN
  IF has_table_privilege('anon', 'public.comment_reactions', 'SELECT') IS NOT TRUE
     OR has_table_privilege('anon', 'public.comment_reactions', 'INSERT') IS NOT TRUE
     OR has_table_privilege('anon', 'public.comment_reactions', 'UPDATE') IS NOT TRUE
     OR has_table_privilege('anon', 'public.comment_reactions', 'DELETE') IS NOT TRUE
     OR has_table_privilege('authenticated', 'public.comment_reactions', 'SELECT') IS NOT TRUE
     OR has_table_privilege('authenticated', 'public.comment_reactions', 'INSERT') IS NOT TRUE
     OR has_table_privilege('authenticated', 'public.comment_reactions', 'UPDATE') IS NOT TRUE
     OR has_table_privilege('authenticated', 'public.comment_reactions', 'DELETE') IS NOT TRUE
     OR has_table_privilege('authenticated', 'public.user_preferences', 'SELECT') IS NOT TRUE
     OR has_table_privilege('authenticated', 'public.user_preferences', 'INSERT') IS NOT TRUE
     OR has_table_privilege('authenticated', 'public.user_preferences', 'UPDATE') IS NOT TRUE
     OR has_table_privilege('authenticated', 'public.user_preferences', 'DELETE') IS NOT TRUE THEN
    RAISE EXCEPTION 'Expected CRUD privileges to remain on comment_reactions and user_preferences';
  END IF;

  IF has_table_privilege('anon', 'public.comment_reactions', 'TRUNCATE')
     OR has_table_privilege('anon', 'public.comment_reactions', 'REFERENCES')
     OR has_table_privilege('anon', 'public.comment_reactions', 'TRIGGER')
     OR has_table_privilege('authenticated', 'public.comment_reactions', 'TRUNCATE')
     OR has_table_privilege('authenticated', 'public.comment_reactions', 'REFERENCES')
     OR has_table_privilege('authenticated', 'public.comment_reactions', 'TRIGGER')
     OR has_table_privilege('anon', 'public.comment_reactions', 'MAINTAIN')
     OR has_table_privilege('authenticated', 'public.comment_reactions', 'MAINTAIN')
     OR has_table_privilege('authenticated', 'public.user_preferences', 'TRUNCATE')
     OR has_table_privilege('authenticated', 'public.user_preferences', 'REFERENCES')
     OR has_table_privilege('authenticated', 'public.user_preferences', 'TRIGGER')
     OR has_table_privilege('authenticated', 'public.user_preferences', 'MAINTAIN') THEN
    RAISE EXCEPTION 'Unexpected DDL privilege remains on comment_reactions or user_preferences';
  END IF;
END
$$;
