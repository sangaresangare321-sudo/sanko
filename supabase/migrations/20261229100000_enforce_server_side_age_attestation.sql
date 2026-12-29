-- Enforce the 13+ self-attestation at the Auth database boundary.
-- This does not collect a date of birth or identity document.
begin;

create or replace function private.guard_signup_pause()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
begin
  if coalesce((select enabled from private.feature_flags where flag_key='signup_paused'),false) then
    raise exception 'Les inscriptions SANKO sont temporairement suspendues. Réessayez plus tard.';
  end if;

  if jsonb_typeof(new.raw_user_meta_data -> 'age_confirmed') is distinct from 'boolean'
     or new.raw_user_meta_data ->> 'age_confirmed' is distinct from 'true' then
    raise exception 'Vous devez confirmer avoir au moins 13 ans pour créer un compte SANKO.';
  end if;

  return new;
end;
$function$;

drop trigger if exists sanko_signup_pause_guard on auth.users;
create trigger sanko_signup_pause_guard
before insert on auth.users
for each row execute function private.guard_signup_pause();

commit;
