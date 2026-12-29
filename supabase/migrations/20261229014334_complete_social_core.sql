-- Core social hardening for SANKO.
-- Prepared for review only: this migration is not applied to any Supabase project here.

create or replace function public.search_visible_profiles(
  search_text text default '',
  result_limit integer default 20,
  result_offset integer default 0
)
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
  select p.id, p.username, p.full_name, p.avatar_url, p.bio,
         p.nom, p.prenom, p.photo, p.ville, p.created_at
  from public.profiles as p
  where private.can_view_profile(p.id)
    and (
      nullif(btrim(search_text), '') is null
      or position(lower(btrim(search_text)) in lower(
        concat_ws(' ', p.username, p.full_name, p.nom, p.prenom, p.bio, p.ville)
      )) > 0
    )
  order by p.created_at desc, p.id
  limit greatest(1, least(coalesce(result_limit, 20), 50))
  offset greatest(coalesce(result_offset, 0), 0);
$$;

revoke all on function public.search_visible_profiles(text, integer, integer) from public;
grant execute on function public.search_visible_profiles(text, integer, integer) to anon, authenticated;

create or replace function public.delete_own_post(target_post_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_id uuid := auth.uid();
begin
  if actor_id is null or not private.is_active_user(actor_id) or not private.has_required_aal() then
    raise exception 'Authentification requise.' using errcode = '42501';
  end if;

  perform 1 from public.posts p
  where p.id = target_post_id
    and (p.author_id = actor_id or p.user_id = actor_id)
  for update;

  if not found then
    raise exception 'Publication introuvable ou accès refusé.' using errcode = '42501';
  end if;

  -- Remove dependent social data explicitly; reports remain as moderation evidence.
  delete from public.likes where post_id = target_post_id;
  delete from public.commentaires where post_id = target_post_id;
  delete from public.comments where post_id = target_post_id;
  delete from public.posts where id = target_post_id;
end;
$$;

revoke all on function public.delete_own_post(uuid) from public, anon;
grant execute on function public.delete_own_post(uuid) to authenticated;

create or replace function private.enforce_social_write_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_id uuid := auth.uid();
  action_count integer := 0;
  action_limit integer := 0;
begin
  if actor_id is null then
    return new;
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(actor_id::text || ':' || tg_table_name, 0)
  );

  if tg_table_name = 'posts' then
    action_limit := 5;
    if coalesce(new.author_id, new.user_id) <> actor_id
       or (new.author_id is not null and new.author_id <> actor_id)
       or (new.user_id is not null and new.user_id <> actor_id) then
      raise exception 'Identité de publication invalide.' using errcode = '42501';
    end if;
    select count(*) into action_count
    from public.posts p
    where (p.author_id = actor_id or p.user_id = actor_id)
      and p.created_at >= now() - interval '10 minutes';
  elsif tg_table_name = 'commentaires' then
    action_limit := 20;
    if new.user_id <> actor_id then
      raise exception 'Identité de commentaire invalide.' using errcode = '42501';
    end if;
    select count(*) into action_count
    from public.commentaires c
    where c.user_id = actor_id
      and c.created_at >= now() - interval '10 minutes';
  elsif tg_table_name = 'likes' then
    action_limit := 60;
    if new.user_id <> actor_id then
      raise exception 'Identité de réaction invalide.' using errcode = '42501';
    end if;
    select count(*) into action_count
    from public.likes l
    where l.user_id = actor_id
      and l.created_at >= now() - interval '10 minutes';
  elsif tg_table_name = 'follows' then
    action_limit := 30;
    if new.follower_id <> actor_id then
      raise exception 'Identité de suivi invalide.' using errcode = '42501';
    end if;
    select count(*) into action_count
    from public.follows f
    where f.follower_id = actor_id
      and f.created_at >= now() - interval '10 minutes';
  elsif tg_table_name = 'messages' then
    action_limit := 40;
    if new.expediteur_id <> actor_id then
      raise exception 'Identité de messagerie invalide.' using errcode = '42501';
    end if;
    select count(*) into action_count
    from public.messages m
    where m.expediteur_id = actor_id
      and m.created_at >= now() - interval '10 minutes';
  else
    return new;
  end if;

  if action_count >= action_limit then
    raise exception 'Limite temporaire atteinte. Réessayez dans quelques minutes.'
      using errcode = 'P0001';
  end if;

  return new;
end;
$$;

revoke all on function private.enforce_social_write_rate_limit() from public, anon, authenticated;

drop trigger if exists posts_social_rate_limit on public.posts;
create trigger posts_social_rate_limit
before insert on public.posts
for each row execute function private.enforce_social_write_rate_limit();

drop trigger if exists commentaires_social_rate_limit on public.commentaires;
create trigger commentaires_social_rate_limit
before insert on public.commentaires
for each row execute function private.enforce_social_write_rate_limit();

drop trigger if exists likes_social_rate_limit on public.likes;
create trigger likes_social_rate_limit
before insert on public.likes
for each row execute function private.enforce_social_write_rate_limit();

drop trigger if exists follows_social_rate_limit on public.follows;
create trigger follows_social_rate_limit
before insert on public.follows
for each row execute function private.enforce_social_write_rate_limit();

drop trigger if exists messages_social_rate_limit on public.messages;
create trigger messages_social_rate_limit
before insert on public.messages
for each row execute function private.enforce_social_write_rate_limit();

create or replace function private.create_social_notification()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_id uuid;
  recipient_id uuid;
  notification_text text;
  enabled boolean := true;
begin
  if tg_table_name = 'follows' then
    actor_id := new.follower_id;
    recipient_id := new.following_id;
    notification_text := 'vous suit maintenant';
    select coalesce(up.notify_follows, true) into enabled
    from public.user_preferences up where up.user_id = recipient_id;
    enabled := coalesce(enabled, true);
  elsif tg_table_name = 'likes' then
    actor_id := new.user_id;
    select coalesce(p.author_id, p.user_id) into recipient_id
    from public.posts p where p.id = new.post_id;
    notification_text := 'a aimé votre publication';
    select coalesce(up.notify_likes, true) into enabled
    from public.user_preferences up where up.user_id = recipient_id;
    enabled := coalesce(enabled, true);
  elsif tg_table_name = 'commentaires' then
    actor_id := new.user_id;
    select coalesce(p.author_id, p.user_id) into recipient_id
    from public.posts p where p.id = new.post_id;
    notification_text := 'a commenté votre publication';
    select coalesce(up.notify_comments, true) into enabled
    from public.user_preferences up where up.user_id = recipient_id;
    enabled := coalesce(enabled, true);
  else
    return new;
  end if;

  if actor_id is not null
     and recipient_id is not null
     and actor_id <> recipient_id
     and enabled
     and not private.is_blocked_between(actor_id, recipient_id) then
    insert into public.notifications(user_id, acteur_id, texte, lu)
    values (recipient_id, actor_id, notification_text, false);
  end if;

  return new;
end;
$$;

revoke all on function private.create_social_notification() from public, anon, authenticated;

drop trigger if exists follows_create_notification on public.follows;
create trigger follows_create_notification
after insert on public.follows
for each row execute function private.create_social_notification();

drop trigger if exists likes_create_notification on public.likes;
create trigger likes_create_notification
after insert on public.likes
for each row execute function private.create_social_notification();

drop trigger if exists commentaires_create_notification on public.commentaires;
create trigger commentaires_create_notification
after insert on public.commentaires
for each row execute function private.create_social_notification();

-- A user may remove only their own media in their own media subfolders.
drop policy if exists media_delete_authenticated_own on storage.objects;
create policy media_delete_authenticated_own
on storage.objects
for delete to authenticated
using (
  bucket_id = 'media'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and (storage.foldername(name))[2] in ('posts', 'stories', 'profiles')
);

create index if not exists idx_commentaires_user_created_at
  on public.commentaires (user_id, created_at desc);
create index if not exists idx_likes_user_created_at
  on public.likes (user_id, created_at desc);
create index if not exists idx_posts_author_created_at
  on public.posts (author_id, created_at desc);
create index if not exists idx_posts_user_created_at
  on public.posts (user_id, created_at desc);
create index if not exists idx_follows_follower_created_at
  on public.follows (follower_id, created_at desc);


-- Direct-message and @mention notifications (posts, comments and messages).
create or replace function private.create_message_notification()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.expediteur_id is not null
     and new.destinataire_id is not null
     and new.expediteur_id <> new.destinataire_id
     and not private.is_blocked_between(new.expediteur_id, new.destinataire_id)
     and coalesce((
       select up.notify_messages from public.user_preferences up
       where up.user_id = new.destinataire_id
     ), true) then
    insert into public.notifications(user_id, acteur_id, texte, lu)
    values (new.destinataire_id, new.expediteur_id, 'vous a envoyé un message', false);
  end if;
  return new;
end;
$$;

revoke all on function private.create_message_notification() from public, anon, authenticated;
drop trigger if exists messages_create_notification on public.messages;
create trigger messages_create_notification
after insert on public.messages
for each row execute function private.create_message_notification();

create or replace function private.create_mention_notifications()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_id uuid;
  body_text text;
  mentioned record;
  message_recipient uuid;
begin
  if tg_table_name = 'posts' then
    actor_id := coalesce(new.author_id, new.user_id);
    body_text := coalesce(new.content, new.texte, '');
  elsif tg_table_name = 'commentaires' then
    actor_id := new.user_id;
    body_text := coalesce(new.texte, '');
  elsif tg_table_name = 'messages' then
    actor_id := new.expediteur_id;
    body_text := coalesce(new.texte, '');
    message_recipient := new.destinataire_id;
  else
    return new;
  end if;

  if actor_id is null or body_text = '' then
    return new;
  end if;

  for mentioned in
    select distinct p.id
    from pg_catalog.regexp_matches(body_text, '@([A-Za-z0-9_.-]{1,30})', 'g') as m
    join public.profiles p on lower(p.username) = lower(m[1])
    where p.id <> actor_id
      and (message_recipient is null or p.id <> message_recipient)
  loop
    if not private.is_blocked_between(actor_id, mentioned.id)
       and coalesce((
         select up.notify_mentions from public.user_preferences up
         where up.user_id = mentioned.id
       ), true) then
      insert into public.notifications(user_id, acteur_id, texte, lu)
      values (mentioned.id, actor_id, 'vous a mentionné dans une publication ou un message', false);
    end if;
  end loop;

  return new;
end;
$$;

revoke all on function private.create_mention_notifications() from public, anon, authenticated;
drop trigger if exists posts_create_mention_notifications on public.posts;
create trigger posts_create_mention_notifications
after insert on public.posts
for each row execute function private.create_mention_notifications();
drop trigger if exists commentaires_create_mention_notifications on public.commentaires;
create trigger commentaires_create_mention_notifications
after insert on public.commentaires
for each row execute function private.create_mention_notifications();
drop trigger if exists messages_create_mention_notifications on public.messages;
create trigger messages_create_mention_notifications
after insert on public.messages
for each row execute function private.create_mention_notifications();
