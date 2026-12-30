-- Regression test for anonymous profile resolution.
-- The disposable bootstrap uses a permissive can_view_profile stub; replace it here
-- with the production visibility rule so this test verifies the RPC boundary.
begin;

create or replace function private.can_view_profile(target_user_id uuid)
returns boolean
language sql
stable
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles as p
    where p.id = target_user_id
      and (p.id = auth.uid() or p.visibilite = 'public')
  );
$$;

insert into public.profiles (id, username, full_name, visibilite)
values
  ('00000000-0000-0000-0000-000000000701', 'sanness-public-visibility-test', 'SANNESS Public Test', 'public'),
  ('00000000-0000-0000-0000-000000000702', 'sanness-private-visibility-test', 'SANNESS Private Test', 'private')
on conflict (id) do update
set username = excluded.username,
    full_name = excluded.full_name,
    visibilite = excluded.visibilite;

do $$
begin
  if not exists (
    select 1 from pg_proc
    where oid = 'public.get_visible_profiles()'::regprocedure
      and prosecdef
      and proconfig @> array['search_path=""']::text[]
  ) then
    raise exception 'get_visible_profiles must be SECURITY DEFINER with an empty search_path';
  end if;
  if not has_function_privilege('anon', 'public.get_visible_profiles()', 'EXECUTE') then
    raise exception 'anon must be able to resolve visible public profiles';
  end if;
  if has_table_privilege('anon', 'public.profiles', 'SELECT') then
    raise exception 'anon must not receive direct SELECT on profiles';
  end if;
end;
$$;

set local role anon;
do $$
begin
  if not exists (
    select 1 from public.get_visible_profiles()
    where id = '00000000-0000-0000-0000-000000000701'
  ) then
    raise exception 'anonymous visitor cannot resolve a public profile';
  end if;
  if exists (
    select 1 from public.get_visible_profiles()
    where id = '00000000-0000-0000-0000-000000000702'
  ) then
    raise exception 'anonymous visitor can resolve a private profile';
  end if;
end;
$$;

reset role;
rollback;
