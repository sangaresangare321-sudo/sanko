-- Require a server-stored 13+ self-attestation for active accounts, including legacy accounts.
-- Existing users must confirm once after login; this is not identity or age verification.
begin;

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
         and u.raw_user_meta_data -> 'age_confirmed' = 'true'::jsonb
         and (p.moderation_suspended_until is null
              or p.moderation_suspended_until <= pg_catalog.now())
     );
$function$;

comment on function private.is_active_user(uuid) is
  'True only for an existing profile with server-stored 13+ self-attestation and no active moderation suspension.';

commit;
