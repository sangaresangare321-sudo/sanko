-- Social-core migration contract tests. Run after bootstrap_social_core.sql and the migration.
begin;

do $$
begin
  if to_regprocedure('public.search_visible_profiles(text,integer,integer)') is null then
    raise exception 'search_visible_profiles RPC is missing';
  end if;
  if to_regprocedure('public.delete_own_post(uuid)') is null then
    raise exception 'delete_own_post RPC is missing';
  end if;
  if position('private.has_required_aal' in pg_get_functiondef('public.delete_own_post(uuid)'::regprocedure)) = 0 then
    raise exception 'delete_own_post must enforce the MFA assurance policy';
  end if;
  if not has_function_privilege('authenticated', 'public.delete_own_post(uuid)', 'EXECUTE') then
    raise exception 'authenticated must be allowed to call delete_own_post';
  end if;
  if has_function_privilege('anon', 'public.delete_own_post(uuid)', 'EXECUTE') then
    raise exception 'anon must not be allowed to call delete_own_post';
  end if;
  if not exists (select 1 from pg_proc where oid='public.delete_own_post(uuid)'::regprocedure and prosecdef) then
    raise exception 'delete_own_post must be SECURITY DEFINER';
  end if;
  if to_regprocedure('private.enforce_social_write_rate_limit()') is null then
    raise exception 'social rate-limit trigger function is missing';
  end if;
  if to_regprocedure('private.create_social_notification()') is null then
    raise exception 'social notification trigger function is missing';
  end if;
  if not exists (select 1 from pg_trigger where tgname = 'posts_social_rate_limit' and not tgisinternal) then
    raise exception 'posts rate-limit trigger is missing';
  end if;
  if not exists (select 1 from pg_trigger where tgname = 'commentaires_social_rate_limit' and not tgisinternal) then
    raise exception 'comment rate-limit trigger is missing';
  end if;
  if not exists (select 1 from pg_trigger where tgname = 'likes_social_rate_limit' and not tgisinternal) then
    raise exception 'like rate-limit trigger is missing';
  end if;
  if not exists (select 1 from pg_trigger where tgname = 'follows_social_rate_limit' and not tgisinternal) then
    raise exception 'follow rate-limit trigger is missing';
  end if;
  if not exists (select 1 from pg_trigger where tgname = 'messages_social_rate_limit' and not tgisinternal) then
    raise exception 'message rate-limit trigger is missing';
  end if;
  if not exists (select 1 from pg_trigger where tgname = 'follows_create_notification' and not tgisinternal) then
    raise exception 'follow notification trigger is missing';
  end if;
  if not exists (select 1 from pg_trigger where tgname = 'likes_create_notification' and not tgisinternal) then
    raise exception 'like notification trigger is missing';
  end if;
  if not exists (select 1 from pg_trigger where tgname = 'commentaires_create_notification' and not tgisinternal) then
    raise exception 'comment notification trigger is missing';
  end if;
  if not exists (select 1 from pg_trigger where tgname = 'messages_create_notification' and not tgisinternal) then
    raise exception 'message notification trigger is missing';
  end if;
  if not exists (select 1 from pg_trigger where tgname = 'posts_create_mention_notifications' and not tgisinternal) then
    raise exception 'post mention trigger is missing';
  end if;
  if not exists (select 1 from pg_trigger where tgname = 'commentaires_create_mention_notifications' and not tgisinternal) then
    raise exception 'comment mention trigger is missing';
  end if;
  if not exists (select 1 from pg_trigger where tgname = 'messages_create_mention_notifications' and not tgisinternal) then
    raise exception 'message mention trigger is missing';
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'media_delete_authenticated_own') then
    raise exception 'owned-media delete policy is missing';
  end if;
end;
$$;

insert into public.profiles(id, username, full_name)
select gen_random_uuid(), 'member-' || n, 'Member ' || n from generate_series(1, 23) n;
do $$
begin
  if (select count(*) from public.search_visible_profiles('', 20, 0)) <> 20 then
    raise exception 'profile search should return the requested page size';
  end if;
  if (select count(*) from public.search_visible_profiles('', 20, 20)) <> 5 then
    raise exception 'profile search offset should return the remaining page';
  end if;
end;
$$;

select set_config('request.jwt.claims', '{"role":"service_role"}', true);
insert into storage.objects(bucket_id, name, metadata) values
  ('media', '00000000-0000-0000-0000-000000000001/posts/owned-test.jpg', '{"size":100,"mimetype":"image/jpeg"}'::jsonb),
  ('media', '00000000-0000-0000-0000-000000000002/posts/other-test.jpg', '{"size":100,"mimetype":"image/jpeg"}'::jsonb);

set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000001', true);
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000001","role":"authenticated","aal":"aal1"}', true);
delete from storage.objects where name = '00000000-0000-0000-0000-000000000001/posts/owned-test.jpg';
delete from storage.objects where name = '00000000-0000-0000-0000-000000000002/posts/other-test.jpg';
insert into public.posts(id, author_id, user_id, content, texte)
values ('00000000-0000-0000-0000-000000000101',
        '00000000-0000-0000-0000-000000000001',
        '00000000-0000-0000-0000-000000000001', 'author post', 'author post');
do $$
declare
  n integer;
begin
  for n in 1..4 loop
    insert into public.posts(author_id, user_id, content, texte)
    values ('00000000-0000-0000-0000-000000000001',
            '00000000-0000-0000-0000-000000000001', 'post ' || n, 'post ' || n);
  end loop;
  begin
    insert into public.posts(author_id, user_id, content, texte)
    values ('00000000-0000-0000-0000-000000000001',
            '00000000-0000-0000-0000-000000000001', 'rate limit probe', 'rate limit probe');
    raise exception 'post rate limit did not reject the sixth post' using errcode = 'P0002';
  exception when sqlstate 'P0001' then
    null;
  end;
end;
$$;

do $message_spoof$
begin
  begin
    insert into public.messages(expediteur_id, destinataire_id, texte)
    values ('00000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-000000000001','spoof attempt');
    raise exception 'message sender spoofing was not rejected' using errcode = 'P0002';
  exception when sqlstate '42501' then
    null;
  end;
end;
$message_spoof$;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000002', true);
insert into public.likes(user_id, post_id)
values ('00000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-000000000101');
insert into public.commentaires(user_id, post_id, texte)
values ('00000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-000000000101','hello');
insert into public.follows(follower_id, following_id)
values ('00000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-000000000001');
insert into public.messages(expediteur_id, destinataire_id, texte)
values ('00000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-000000000001','Bonjour !');
do $message_rate$
declare n integer;
begin
  for n in 1..39 loop
    insert into public.messages(expediteur_id, destinataire_id, texte)
    values ('00000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-000000000001','message ' || n);
  end loop;
  begin
    insert into public.messages(expediteur_id, destinataire_id, texte)
    values ('00000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-000000000001','rate limit probe');
    raise exception 'message rate limit did not reject the 41st message' using errcode = 'P0002';
  exception when sqlstate 'P0001' then
    null;
  end;
end;
$message_rate$;
insert into public.posts(author_id, user_id, content, texte)
values ('00000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-000000000002','Salut @owner','Salut @owner');

do $$
begin
  if (select count(*) from public.notifications where user_id='00000000-0000-0000-0000-000000000001') <> 44 then
    raise exception 'likes, comments, follows, 40 messages and mentions should create notifications';
  end if;
  if not exists (select 1 from public.notifications where user_id='00000000-0000-0000-0000-000000000001' and texte like '%mentionné%') then
    raise exception 'mention notification was not created';
  end if;
  if not exists (select 1 from public.notifications where user_id='00000000-0000-0000-0000-000000000001' and texte like '%message%') then
    raise exception 'direct-message notification was not created';
  end if;
  begin
    perform public.delete_own_post('00000000-0000-0000-0000-000000000101');
    raise exception 'another account deleted a post it does not own' using errcode = 'P0002';
  exception when sqlstate '42501' then
    null;
  end;
end;
$$;

select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000001', true);
select public.delete_own_post('00000000-0000-0000-0000-000000000101');
do $$
begin
  if exists (select 1 from public.posts where id='00000000-0000-0000-0000-000000000101') then
    raise exception 'owner deletion did not remove the post';
  end if;
  if exists (select 1 from public.likes where post_id='00000000-0000-0000-0000-000000000101') then
    raise exception 'owner deletion did not remove associated likes';
  end if;
  if exists (select 1 from public.commentaires where post_id='00000000-0000-0000-0000-000000000101') then
    raise exception 'owner deletion did not remove associated comments';
  end if;
end;
$$;

reset role;
do $storage_check$
begin
  if exists (select 1 from storage.objects where name = '00000000-0000-0000-0000-000000000001/posts/owned-test.jpg') then
    raise exception 'owner could not delete their own media';
  end if;
  if not exists (select 1 from storage.objects where name = '00000000-0000-0000-0000-000000000002/posts/other-test.jpg') then
    raise exception 'owner deleted another account media';
  end if;
end;
$storage_check$;
rollback;
