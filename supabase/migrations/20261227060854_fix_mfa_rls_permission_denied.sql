-- Fix MFA-aware RLS policies without granting client roles access to auth.mfa_factors.
-- The original policies queried auth.mfa_factors directly as the authenticated role,
-- which caused SQLSTATE 42501 during normal table access. The existing SECURITY DEFINER
-- helper performs the protected lookup and preserves the intended AAL2 enforcement.

DO $$
DECLARE
  t record;
BEGIN
  FOR t IN
    SELECT n.nspname AS schema_name, c.relname AS table_name
    FROM pg_class c
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname IN ('public', 'private')
      AND c.relkind IN ('r', 'p')
      AND c.relrowsecurity
  LOOP
    EXECUTE format(
      'DROP POLICY IF EXISTS require_aal2_when_mfa_enrolled ON %I.%I',
      t.schema_name,
      t.table_name
    );

    EXECUTE format(
      'CREATE POLICY require_aal2_when_mfa_enrolled
       ON %I.%I
       AS RESTRICTIVE
       FOR ALL
       TO authenticated
       USING (private.has_required_aal())
       WITH CHECK (private.has_required_aal())',
      t.schema_name,
      t.table_name
    );
  END LOOP;
END
$$;
