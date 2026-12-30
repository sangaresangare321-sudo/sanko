-- Allow anonymous visitors to resolve only profiles that pass the existing visibility guard.
-- SECURITY DEFINER is required because anon intentionally has no SELECT grant on public.profiles.
-- private.can_view_profile enforces public/friends/private visibility, blocks, and account/MFA checks.
create or replace function public.get_visible_profiles()
returns table (
  id uuid,
  username text,
  full_name text,
  avatar_url text,
  bio text,
  nom text,
  prenom text,
  photo text,
  ville text,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    p.id,
    p.username,
    coalesce(nullif(p.full_name, ''), trim(coalesce(p.prenom, '') || ' ' || coalesce(p.nom, ''))) as full_name,
    coalesce(nullif(p.avatar_url, ''), p.photo, '') as avatar_url,
    p.bio,
    p.nom,
    p.prenom,
    p.photo,
    p.ville,
    p.created_at
  from public.profiles as p
  where private.can_view_profile(p.id);
$$;

revoke all on function public.get_visible_profiles() from public, anon, authenticated, service_role;
grant execute on function public.get_visible_profiles() to anon, authenticated, service_role;
