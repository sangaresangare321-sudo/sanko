CREATE OR REPLACE FUNCTION private.has_required_aal()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT auth.uid() IS NULL
    OR ARRAY[coalesce(auth.jwt()->>'aal', 'aal1')] <@ (
      SELECT CASE
        WHEN count(id) > 0 THEN ARRAY['aal2']
        ELSE ARRAY['aal1', 'aal2']
      END
      FROM auth.mfa_factors
      WHERE user_id = (SELECT auth.uid())
        AND status = 'verified'
    );
$function$;

REVOKE EXECUTE ON FUNCTION private.has_required_aal() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.has_required_aal() TO anon, authenticated;

CREATE OR REPLACE FUNCTION private.can_view_profile(target_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT CASE
    WHEN target_user_id IS NULL THEN false
    WHEN auth.uid() IS NOT NULL AND NOT private.has_required_aal() THEN false
    WHEN auth.uid() IS NOT NULL
      AND NOT private.is_active_user(auth.uid()) THEN false
    ELSE EXISTS (
      SELECT 1
      FROM public.profiles AS p
      WHERE p.id = target_user_id
        AND (
          p.id = auth.uid()
          OR p.visibilite = 'public'
          OR (
            p.visibilite = 'amis'
            AND EXISTS (
              SELECT 1
              FROM public.amis AS a
              WHERE (a.user_id = auth.uid() AND a.ami_id = p.id)
                 OR (a.ami_id = auth.uid() AND a.user_id = p.id)
            )
          )
        )
        AND NOT private.is_blocked_between(auth.uid(), p.id)
    )
  END;
$function$;

CREATE OR REPLACE FUNCTION private.can_read_media(object_name text)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  parts text[];
  owner_id uuid;
  folder_name text;
BEGIN
  IF NOT private.has_required_aal() THEN
    RETURN false;
  END IF;

  parts := storage.foldername(object_name);
  IF parts IS NULL OR array_length(parts, 1) < 2 THEN
    RETURN false;
  END IF;

  BEGIN
    owner_id := parts[1]::uuid;
  EXCEPTION WHEN others THEN
    RETURN false;
  END;
  folder_name := parts[2];

  IF NOT private.can_view_profile(owner_id) THEN
    RETURN false;
  END IF;

  IF folder_name = 'profiles' THEN
    RETURN EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = owner_id
        AND (p.photo = object_name OR p.couverture = object_name)
    );
  ELSIF folder_name = 'posts' THEN
    RETURN EXISTS (
      SELECT 1 FROM public.posts p
      WHERE (p.media_url = object_name OR p.media = object_name)
        AND private.can_view_profile(COALESCE(p.author_id, p.user_id))
    );
  ELSIF folder_name = 'stories' THEN
    RETURN EXISTS (
      SELECT 1 FROM public.stories s
      WHERE s.media_url = object_name
        AND s.expires_at > now()
        AND private.can_view_profile(s.author_id)
    );
  END IF;

  RETURN false;
END;
$function$;

CREATE OR REPLACE FUNCTION private.is_sanko_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT (auth.jwt()->>'aal' = 'aal2')
    AND EXISTS (
      SELECT 1 FROM private.sanko_admins a
      WHERE a.user_id = (SELECT auth.uid())
    );
$function$;

CREATE OR REPLACE FUNCTION private.request_founder_payout(p_method text, p_amount_xof bigint)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_uid uuid := auth.uid();
  v_wallet_id uuid;
  v_available bigint;
  v_reserved bigint;
  v_request_id uuid;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Authentification requise'; END IF;
  IF NOT private.has_required_aal() THEN RAISE EXCEPTION 'Une vérification MFA est requise pour cette opération'; END IF;
  IF p_method NOT IN ('mobile_money','bank_transfer') THEN RAISE EXCEPTION 'Méthode de retrait invalide'; END IF;
  IF p_amount_xof IS NULL OR p_amount_xof < 1000 OR p_amount_xof > 100000000 THEN
    RAISE EXCEPTION 'Le montant doit être compris entre 1 000 et 100 000 000 F CFA';
  END IF;
  SELECT id INTO v_wallet_id FROM private.founder_wallets WHERE founder_id=v_uid FOR UPDATE;
  IF v_wallet_id IS NULL THEN RAISE EXCEPTION 'Portefeuille fondateur introuvable'; END IF;
  SELECT coalesce(sum(CASE
    WHEN entry_type IN ('credit','adjustment') AND status='available' THEN amount_xof
    WHEN entry_type='debit' AND status='available' THEN -amount_xof ELSE 0 END),0)
    INTO v_available
    FROM private.founder_ledger_entries WHERE wallet_id=v_wallet_id;
  SELECT coalesce(sum(amount_xof),0) INTO v_reserved
    FROM private.founder_payout_requests
    WHERE wallet_id=v_wallet_id AND status IN ('requested','approved','processing');
  IF p_amount_xof > greatest(v_available-v_reserved,0) THEN RAISE EXCEPTION 'Solde disponible insuffisant'; END IF;
  INSERT INTO private.founder_payout_requests(wallet_id,method,amount_xof,status)
    VALUES(v_wallet_id,p_method,p_amount_xof,'requested') RETURNING id INTO v_request_id;
  RETURN jsonb_build_object('request_id',v_request_id,'status','requested','amount_xof',p_amount_xof);
END;
$function$;

DROP POLICY IF EXISTS require_aal2_when_mfa_enrolled ON storage.objects;
CREATE POLICY require_aal2_when_mfa_enrolled
ON storage.objects
AS RESTRICTIVE
FOR ALL
TO authenticated
USING (private.has_required_aal())
WITH CHECK (private.has_required_aal());
