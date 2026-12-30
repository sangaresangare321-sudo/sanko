-- Move the 13+ self-attestation to server-managed app_metadata.
-- This is a self-attestation, not identity or age verification.
begin;

create or replace function private.guard_signup_pause()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
begin
  if coalesce((select enabled from private.feature_flags where flag_key = 'signup_paused'), false) then
    raise exception 'Les inscriptions SANNESS sont temporairement suspendues. Réessayez plus tard.';
  end if;

  if jsonb_typeof(new.raw_user_meta_data -> 'age_confirmed') is distinct from 'boolean'
     or new.raw_user_meta_data ->> 'age_confirmed' is distinct from 'true' then
    raise exception 'Vous devez confirmer avoir au moins 13 ans pour créer un compte SANNESS.';
  end if;

  new.raw_app_meta_data :=
    coalesce(new.raw_app_meta_data, '{}'::jsonb)
    || jsonb_build_object(
      'age_confirmed', true,
      'age_confirmed_at', pg_catalog.clock_timestamp()::text
    );

  return new;
end;
$function$;

update auth.users
set raw_app_meta_data =
  coalesce(raw_app_meta_data, '{}'::jsonb)
  || jsonb_build_object(
    'age_confirmed', true,
    'age_confirmed_at', coalesce(raw_app_meta_data ->> 'age_confirmed_at', pg_catalog.clock_timestamp()::text)
  )
where raw_user_meta_data -> 'age_confirmed' = 'true'::jsonb
  and raw_app_meta_data -> 'age_confirmed' is distinct from 'true'::jsonb;

create or replace function private.is_active_user(target_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path to ''
as $function$
  select target_user_id is not null
     and exists (
       select 1
       from auth.users u
       join public.profiles p on p.id = u.id
       where u.id = target_user_id
         and u.raw_app_meta_data -> 'age_confirmed' = 'true'::jsonb
         and (p.moderation_suspended_until is null
              or p.moderation_suspended_until <= pg_catalog.now())
     );
$function$;

comment on function private.is_active_user(uuid) is
  'True only for an existing profile with server-managed 13+ self-attestation in app_metadata and no active moderation suspension. This is self-attestation, not identity verification.';

alter policy follows_delete_owner_active on public.follows
  using (
    (select private.is_active_user((select auth.uid())))
    and follower_id = (select auth.uid())
  );

alter policy follows_insert_secure on public.follows
  with check (
    (select private.is_active_user((select auth.uid())))
    and follower_id = (select auth.uid())
    and following_id is not null
    and following_id <> (select auth.uid())
    and not (select private.is_blocked_between((select auth.uid()), following_id))
    and private.can_view_profile(following_id)
  );

alter policy follows_select_visible_profiles on public.follows
  using (
    (
      (select auth.uid()) is not null
      and (
        follower_id = (select auth.uid())
        or following_id = (select auth.uid())
      )
    )
    or (
      private.can_view_profile(follower_id)
      and private.can_view_profile(following_id)
    )
  );

commit;
