-- Admin-only report queue with content preview and target-account history.
create or replace function public.admin_report_queue()
returns table(
  report_id uuid, report_table text, category text, target_id text, reporter_id uuid,
  target_user_id uuid, reason text, status text, created_at timestamptz,
  content_preview text, author_username text, author_full_name text, author_created_at timestamptz,
  author_posts_count bigint, author_reports_count bigint, severity_score integer
)
language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is null or not private.is_sanko_admin() then
    raise exception 'Accès réservé à l’administrateur SANKO avec double vérification.';
  end if;
  return query
  with report_rows as (
    select s.id as report_id,'signalements'::text as report_table,'Publication'::text as category,
      s.post_id::text as target_id,s.user_id as reporter_id,coalesce(p.author_id,p.user_id) as target_user_id,
      s.raison as reason,s.status,s.created_at,
      left(coalesce(nullif(p.content,''),nullif(p.texte,''),nullif(p.media_url,'')),500) as content_preview,
      pr.username as author_username,pr.full_name as author_full_name,pr.created_at as author_created_at
    from public.signalements s left join public.posts p on p.id=s.post_id
    left join public.profiles pr on pr.id=coalesce(p.author_id,p.user_id)
    union all
    select r.id,'user_reports'::text,'Profil'::text,r.reported_user_id::text,r.reporter_id,r.reported_user_id,
      r.reason,r.status,r.created_at,null::text,pr.username,pr.full_name,pr.created_at
    from public.user_reports r left join public.profiles pr on pr.id=r.reported_user_id
    union all
    select r.id,'content_reports'::text,coalesce(r.content_type,'Contenu'),r.content_id,r.reporter_id,
      coalesce(r.reported_user_id,
        (select p.author_id from public.posts p where p.id::text=r.content_id limit 1),
        (select s.author_id from public.stories s where s.id::text=r.content_id limit 1),
        (select c.user_id from public.commentaires c where c.id::text=r.content_id limit 1),
        (select m.expediteur_id from public.messages m where m.id::text=r.content_id limit 1)),
      r.reason,r.status,r.created_at,
      case
        when r.content_type='post' then (select left(coalesce(nullif(p.content,''),nullif(p.texte,''),nullif(p.media_url,'')),500) from public.posts p where p.id::text=r.content_id limit 1)
        when r.content_type='story' then (select left(s.media_url,500) from public.stories s where s.id::text=r.content_id limit 1)
        when r.content_type='comment' then (select left(c.texte,500) from public.commentaires c where c.id::text=r.content_id limit 1)
        when r.content_type='message' then (select left(m.texte,500) from public.messages m where m.id::text=r.content_id limit 1)
        else null
      end,pr.username,pr.full_name,pr.created_at
    from public.content_reports r
    left join public.profiles pr on pr.id=coalesce(r.reported_user_id,
      (select p.author_id from public.posts p where p.id::text=r.content_id limit 1),
      (select s.author_id from public.stories s where s.id::text=r.content_id limit 1),
      (select c.user_id from public.commentaires c where c.id::text=r.content_id limit 1))
  )
  select rr.report_id,rr.report_table,rr.category,rr.target_id,rr.reporter_id,rr.target_user_id,
    rr.reason,rr.status,rr.created_at,rr.content_preview,rr.author_username,rr.author_full_name,rr.author_created_at,
    (select count(*) from public.posts p where coalesce(p.author_id,p.user_id)=rr.target_user_id),
    (select count(*) from public.user_reports u where u.reported_user_id=rr.target_user_id) +
      (select count(*) from public.content_reports c where c.reported_user_id=rr.target_user_id),
    case
      when coalesce(rr.reason,'') ilike any(array['%menace%','%violence%','%chantage%','%mineur%','%exploitation%','%danger%','%harcèlement%']) then 3
      when coalesce(rr.reason,'') ilike any(array['%arnaque%','%fraude%','%usurpation%','%intimidation%','%haine%','%nudité%']) then 2
      when coalesce(rr.reason,'') ilike any(array['%spam%','%publicité%','%faux%','%robot%']) then 1
      else 0
    end
  from report_rows rr order by 16 desc,rr.created_at asc limit 300;
end;
$$;
revoke all on function public.admin_report_queue() from public, anon;
grant execute on function public.admin_report_queue() to authenticated;
