-- Enforce the emergency signup pause at the Auth database boundary.
create or replace function private.guard_signup_pause()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if coalesce((select enabled from private.feature_flags where flag_key='signup_paused'),false) then
    raise exception 'Les inscriptions SANKO sont temporairement suspendues. Réessayez plus tard.';
  end if;
  return new;
end;
$$;
drop trigger if exists sanko_signup_pause_guard on auth.users;
create trigger sanko_signup_pause_guard before insert on auth.users for each row execute function private.guard_signup_pause();
revoke all on function private.guard_signup_pause() from public, anon, authenticated;
