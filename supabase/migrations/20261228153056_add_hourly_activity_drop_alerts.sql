-- Add one-hour activity windows for rapid in-cockpit drop alerts.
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
    'users_last_hour',(select count(*) from auth.users where created_at >= now()-interval '1 hour'),
    'users_previous_hour',(select count(*) from auth.users where created_at >= now()-interval '2 hours' and created_at < now()-interval '1 hour'),
    'posts_total',(select count(*) from public.posts),
    'posts_today',(select count(*) from public.posts where created_at >= date_trunc('day',now())),
    'posts_previous_day',(select count(*) from public.posts where created_at >= date_trunc('day',now()) - interval '1 day' and created_at < date_trunc('day',now())),
    'posts_last_hour',(select count(*) from public.posts where created_at >= now()-interval '1 hour'),
    'posts_previous_hour',(select count(*) from public.posts where created_at >= now()-interval '2 hours' and created_at < now()-interval '1 hour'),
    'reports_pending',(select count(*) from public.signalements where status in ('pending','reviewing')) +
      (select count(*) from public.user_reports where status in ('pending','reviewing')) +
      (select count(*) from public.content_reports where status in ('pending','reviewing')),
    'errors_24h',(select count(*) from private.app_error_events where created_at >= now() - interval '24 hours')
  ) into result;
  return result;
end;
$$;
