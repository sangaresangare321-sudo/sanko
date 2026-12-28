-- Add admin-only account email, last sign-in and suspicious activity triage.
drop function if exists public.admin_search_users(text);
create function public.admin_search_users(search_text text)
returns table(user_id uuid, username text, full_name text, user_email text, created_at timestamptz, last_sign_in_at timestamptz, suspended_until timestamptz, posts_count bigint, reports_count bigint)
language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is null or not private.is_sanko_admin() then
    raise exception 'Accès réservé à l’administrateur SANKO avec double vérification.';
  end if;
  return query
    select p.id,p.username,p.full_name,au.email::text,p.created_at,au.last_sign_in_at,p.moderation_suspended_until,
      (select count(*) from public.posts po where coalesce(po.author_id,po.user_id)=p.id),
      (select count(*) from public.user_reports ur where ur.reported_user_id=p.id) +
      (select count(*) from public.content_reports cr where cr.reported_user_id=p.id)
    from public.profiles p join auth.users au on au.id=p.id
    where nullif(trim(search_text),'') is not null
      and (p.username ilike '%'||trim(search_text)||'%' or p.full_name ilike '%'||trim(search_text)||'%' or au.email ilike '%'||trim(search_text)||'%' or p.id::text=trim(search_text))
    order by p.created_at desc limit 50;
end;
$$;

create or replace function public.admin_suspicious_users()
returns table(user_id uuid, username text, full_name text, user_email text, created_at timestamptz, posts_last_24h bigint, reports_count bigint, signal text)
language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is null or not private.is_sanko_admin() then
    raise exception 'Accès réservé à l’administrateur SANKO avec double vérification.';
  end if;
  return query
  select p.id,p.username,p.full_name,au.email::text,p.created_at,pc.total,rc.total,
    case when rc.total>=3 then 'Signalements répétés'
         when pc.total>=10 then 'Volume de publications inhabituel'
         else 'Activité à vérifier' end
  from public.profiles p
  join auth.users au on au.id=p.id
  left join lateral (select count(*)::bigint as total from public.posts po where coalesce(po.author_id,po.user_id)=p.id and po.created_at>=now()-interval '24 hours') pc on true
  left join lateral (select
    ((select count(*) from public.user_reports ur where ur.reported_user_id=p.id)+
     (select count(*) from public.content_reports cr where cr.reported_user_id=p.id))::bigint as total) rc on true
  where (rc.total>=3 or pc.total>=10)
    and not exists(select 1 from private.sanko_admins a where a.user_id=p.id)
  order by rc.total desc,pc.total desc,p.created_at desc limit 100;
end;
$$;
revoke all on function public.admin_search_users(text) from public, anon;
revoke all on function public.admin_suspicious_users() from public, anon;
grant execute on function public.admin_search_users(text) to authenticated;
grant execute on function public.admin_suspicious_users() to authenticated;
