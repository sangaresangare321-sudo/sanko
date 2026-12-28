-- Lightweight migration assertions; run with: supabase test db
begin;

do $$
begin
  if to_regprocedure('public.search_visible_profiles(text,integer,integer)') is null then
    raise exception 'search_visible_profiles RPC is missing';
  end if;
  if to_regprocedure('public.delete_own_post(uuid)') is null then
    raise exception 'delete_own_post RPC is missing';
  end if;
  if position('private.has_required_aal' in pg_get_functiondef('public.delete_own_post(uuid)'::regprocedure)) = 0 then
    raise exception 'delete_own_post must enforce the MFA assurance policy';
  end if;
  if to_regprocedure('private.enforce_social_write_rate_limit()') is null then
    raise exception 'social rate-limit trigger function is missing';
  end if;
  if to_regprocedure('private.create_social_notification()') is null then
    raise exception 'social notification trigger function is missing';
  end if;
  if not exists (select 1 from pg_trigger where tgname = 'posts_social_rate_limit' and not tgisinternal) then
    raise exception 'posts rate-limit trigger is missing';
  end if;
  if not exists (select 1 from pg_trigger where tgname = 'follows_create_notification' and not tgisinternal) then
    raise exception 'follow notification trigger is missing';
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'media_delete_authenticated_own') then
    raise exception 'owned-media delete policy is missing';
  end if;
end;
$$;

rollback;
