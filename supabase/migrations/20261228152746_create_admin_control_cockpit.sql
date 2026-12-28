-- Private admin cockpit: feature flags, metrics, error telemetry, user actions and audit RPCs.
create table if not exists private.feature_flags (
  id uuid primary key default gen_random_uuid(),
  flag_key text not null unique,
  enabled boolean not null default false,
  description text not null default '',
  updated_by uuid references auth.users(id),
  updated_at timestamptz not null default now()
);
alter table private.feature_flags enable row level security;
revoke all on private.feature_flags from anon, authenticated;
insert into private.feature_flags(flag_key,enabled,description)
values ('maintenance_mode',false,'Mettre temporairement SANKO en maintenance.'),
       ('signup_paused',false,'Suspendre temporairement les nouvelles inscriptions.')
on conflict(flag_key) do nothing;

create table if not exists private.app_error_events (
  id bigint generated always as identity primary key,
  user_id uuid,
  route text not null default '',
  message text not null default '',
  created_at timestamptz not null default now()
);
alter table private.app_error_events enable row level security;
revoke all on private.app_error_events from anon, authenticated;

create or replace function public.admin_dashboard_snapshot()
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare result jsonb;
begin
  if auth.uid() is null or not private.is_sanko_admin() then
    raise exception 'Accès réservé à l’administrateur SANKO avec double vérification.';
  end if;
  select jsonb_build_object(
    'users_total',(select count(*) from auth.users),
    'users_today',(select count(*) from auth.users where created_at >= date_trunc('day',now())),
    'users_previous_day',(select count(*) from auth.users where created_at >= date_trunc('day',now()) - interval '1 day' and created_at < date_trunc('day',now())),
    'posts_total',(select count(*) from public.posts),
    'posts_today',(select count(*) from public.posts where created_at >= date_trunc('day',now())),
    'posts_previous_day',(select count(*) from public.posts where created_at >= date_trunc('day',now()) - interval '1 day' and created_at < date_trunc('day',now())),
    'reports_pending',(select count(*) from public.signalements where status in ('pending','reviewing')) +
      (select count(*) from public.user_reports where status in ('pending','reviewing')) +
      (select count(*) from public.content_reports where status in ('pending','reviewing')),
    'errors_24h',(select count(*) from private.app_error_events where created_at >= now() - interval '24 hours')
  ) into result;
  return result;
end;
$$;

create or replace function public.admin_search_users(search_text text)
returns table(user_id uuid, username text, full_name text, created_at timestamptz, suspended_until timestamptz, posts_count bigint, reports_count bigint)
language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is null or not private.is_sanko_admin() then
    raise exception 'Accès réservé à l’administrateur SANKO avec double vérification.';
  end if;
  return query
    select p.id,p.username,p.full_name,p.created_at,p.moderation_suspended_until,
      (select count(*) from public.posts po where coalesce(po.author_id,po.user_id)=p.id),
      (select count(*) from public.user_reports ur where ur.reported_user_id=p.id) +
      (select count(*) from public.content_reports cr where cr.reported_user_id=p.id)
    from public.profiles p
    where nullif(trim(search_text),'') is not null
      and (p.username ilike '%'||trim(search_text)||'%' or p.full_name ilike '%'||trim(search_text)||'%' or p.id::text = trim(search_text))
    order by p.created_at desc limit 50;
end;
$$;

create or replace function public.admin_list_feature_flags()
returns table(id uuid, flag_key text, enabled boolean, description text, updated_at timestamptz)
language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is null or not private.is_sanko_admin() then
    raise exception 'Accès réservé à l’administrateur SANKO avec double vérification.';
  end if;
  return query select f.id,f.flag_key,f.enabled,f.description,f.updated_at from private.feature_flags f order by f.flag_key;
end;
$$;

create or replace function public.admin_set_feature_flag(flag_name text, flag_value boolean)
returns boolean language plpgsql security definer set search_path = ''
as $$
declare flag_id uuid;
begin
  if auth.uid() is null or not private.is_sanko_admin() then
    raise exception 'Accès réservé à l’administrateur SANKO avec double vérification.';
  end if;
  if flag_name not in ('maintenance_mode','signup_paused') then raise exception 'Interrupteur inconnu'; end if;
  insert into private.feature_flags(flag_key,enabled,updated_by,updated_at)
  values(flag_name,flag_value,auth.uid(),now())
  on conflict(flag_key) do update set enabled=excluded.enabled,updated_by=excluded.updated_by,updated_at=now()
  returning id into flag_id;
  insert into private.moderation_actions(moderator_id,action,target_type,target_id)
  values(auth.uid(),case when flag_value then 'enable_flag' else 'disable_flag' end,'feature_flag',flag_id);
  return true;
end;
$$;

create or replace function public.get_runtime_controls()
returns jsonb language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'maintenance_mode',coalesce((select enabled from private.feature_flags where flag_key='maintenance_mode'),false),
    'signup_paused',coalesce((select enabled from private.feature_flags where flag_key='signup_paused'),false)
  );
$$;

create or replace function public.record_app_error(error_route text, error_message text)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is null then return; end if;
  if (select count(*) from private.app_error_events e where e.user_id=auth.uid() and e.created_at > now()-interval '1 minute') >= 20 then return; end if;
  insert into private.app_error_events(user_id,route,message)
  values(auth.uid(),left(coalesce(error_route,''),240),left(coalesce(error_message,''),800));
end;
$$;

create or replace function public.admin_get_audit()
returns table(id uuid, moderator_id uuid, action text, target_type text, target_id uuid, created_at timestamptz)
language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is null or not private.is_sanko_admin() then
    raise exception 'Accès réservé à l’administrateur SANKO avec double vérification.';
  end if;
  return query select a.id,a.moderator_id,a.action,a.target_type,a.target_id,a.created_at
    from private.moderation_actions a order by a.created_at desc limit 100;
end;
$$;

create or replace function public.admin_update_report_status(report_table text, report_id uuid, new_status text)
returns boolean language plpgsql security definer set search_path = ''
as $$
declare affected integer;
begin
  if auth.uid() is null or not private.is_sanko_admin() then
    raise exception 'Accès réservé à l’administrateur SANKO avec double vérification.';
  end if;
  if new_status not in ('pending','reviewing','actioned','dismissed') then raise exception 'Statut invalide'; end if;
  if report_table='signalements' then update public.signalements set status=new_status where id=report_id;
  elsif report_table='user_reports' then update public.user_reports set status=new_status where id=report_id;
  elsif report_table='content_reports' then update public.content_reports set status=new_status where id=report_id;
  else raise exception 'Type de signalement invalide'; end if;
  get diagnostics affected = row_count;
  if affected=0 then raise exception 'Signalement introuvable'; end if;
  insert into private.moderation_actions(moderator_id,action,target_type,target_id)
  values(auth.uid(),'report_'||new_status,report_table,report_id);
  return true;
end;
$$;

create or replace function public.admin_warn_user(target_user_id uuid, warning_text text)
returns boolean language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is null or not private.is_sanko_admin() then
    raise exception 'Accès réservé à l’administrateur SANKO avec double vérification.';
  end if;
  if target_user_id is null or target_user_id=auth.uid()
    or exists(select 1 from private.sanko_admins a where a.user_id=target_user_id) then raise exception 'Compte cible invalide ou protégé'; end if;
  if not exists(select 1 from public.profiles p where p.id=target_user_id) then raise exception 'Compte introuvable'; end if;
  insert into public.notifications(user_id,acteur_id,texte,lu)
  values(target_user_id,auth.uid(),left('Avertissement de modération SANKO : '||coalesce(warning_text,'Veuillez respecter les règles de la communauté.'),500),false);
  insert into private.moderation_actions(moderator_id,action,target_type,target_id)
  values(auth.uid(),'warn','user',target_user_id);
  return true;
end;
$$;

create or replace function public.admin_reactivate_user(target_user_id uuid)
returns boolean language plpgsql security definer set search_path = ''
as $$
declare affected integer;
begin
  if auth.uid() is null or not private.is_sanko_admin() then
    raise exception 'Accès réservé à l’administrateur SANKO avec double vérification.';
  end if;
  if target_user_id is null or target_user_id=auth.uid()
    or exists(select 1 from private.sanko_admins a where a.user_id=target_user_id) then raise exception 'Compte cible invalide ou protégé'; end if;
  update public.profiles set moderation_suspended_until=null,moderation_suspended_by=null where id=target_user_id;
  get diagnostics affected = row_count;
  if affected=0 then raise exception 'Compte introuvable'; end if;
  insert into private.moderation_actions(moderator_id,action,target_type,target_id)
  values(auth.uid(),'reactivate','user',target_user_id);
  return true;
end;
$$;

revoke all on function public.admin_dashboard_snapshot() from public, anon;
revoke all on function public.admin_search_users(text) from public, anon;
revoke all on function public.admin_list_feature_flags() from public, anon;
revoke all on function public.admin_set_feature_flag(text,boolean) from public, anon;
revoke all on function public.admin_get_audit() from public, anon;
revoke all on function public.admin_update_report_status(text,uuid,text) from public, anon;
revoke all on function public.admin_warn_user(uuid,text) from public, anon;
revoke all on function public.admin_reactivate_user(uuid) from public, anon;
grant execute on function public.admin_dashboard_snapshot() to authenticated;
grant execute on function public.admin_search_users(text) to authenticated;
grant execute on function public.admin_list_feature_flags() to authenticated;
grant execute on function public.admin_set_feature_flag(text,boolean) to authenticated;
grant execute on function public.admin_get_audit() to authenticated;
grant execute on function public.admin_update_report_status(text,uuid,text) to authenticated;
grant execute on function public.admin_warn_user(uuid,text) to authenticated;
grant execute on function public.admin_reactivate_user(uuid) to authenticated;
revoke all on function public.record_app_error(text,text) from public, anon;
grant execute on function public.record_app_error(text,text) to authenticated;
revoke all on function public.get_runtime_controls() from public;
grant execute on function public.get_runtime_controls() to anon, authenticated;
