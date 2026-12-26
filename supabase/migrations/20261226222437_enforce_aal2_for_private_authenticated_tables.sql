DO $$
DECLARE t record;
BEGIN
  FOR t IN
    SELECT c.relname
    FROM pg_class c
    JOIN pg_namespace n ON n.oid=c.relnamespace
    WHERE n.nspname='private' AND c.relkind IN ('r','p') AND c.relrowsecurity
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS require_aal2_when_mfa_enrolled ON private.%I', t.relname);
    EXECUTE format(
      'CREATE POLICY require_aal2_when_mfa_enrolled ON private.%I AS RESTRICTIVE FOR ALL TO authenticated
       USING (
         ARRAY[(SELECT auth.jwt()->>''aal'')] <@ (
           SELECT CASE WHEN count(id) > 0 THEN ARRAY[''aal2''] ELSE ARRAY[''aal1'',''aal2''] END
           FROM auth.mfa_factors
           WHERE user_id = (SELECT auth.uid()) AND status = ''verified''
         )
       )
       WITH CHECK (
         ARRAY[(SELECT auth.jwt()->>''aal'')] <@ (
           SELECT CASE WHEN count(id) > 0 THEN ARRAY[''aal2''] ELSE ARRAY[''aal1'',''aal2''] END
           FROM auth.mfa_factors
           WHERE user_id = (SELECT auth.uid()) AND status = ''verified''
         )
       )', t.relname
    );
  END LOOP;
END $$;
