-- Test media ownership, file limits, per-user quota, global quota and usage accounting.
begin;

-- User 1 uploads a valid media file.
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000001', true);
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000001","role":"authenticated","aal":"aal1"}', true);

insert into storage.objects(bucket_id,name,metadata)
values ('media','00000000-0000-0000-0000-000000000001/posts/quota-test.jpg',
        '{"size":1000000,"mimetype":"image/jpeg"}'::jsonb);

update storage.objects
set metadata = jsonb_set(metadata, '{size}', '2000000'::jsonb)
where bucket_id='media' and name='00000000-0000-0000-0000-000000000001/posts/quota-test.jpg';

do $$
declare usage record;
begin
  select object_count,total_bytes into usage
  from private.media_usage
  where user_id='00000000-0000-0000-0000-000000000001';
  if usage.object_count <> 1 or usage.total_bytes <> 2000000 then
    raise exception 'Usage accounting after insert/update is incorrect';
  end if;
end;
$$;

-- A user cannot upload into another user's folder.
do $$
declare rejected boolean := false;
begin
  begin
    insert into storage.objects(bucket_id,name,metadata)
    values ('media','00000000-0000-0000-0000-000000000002/posts/forbidden.jpg',
            '{"size":1000,"mimetype":"image/jpeg"}'::jsonb);
  exception when others then rejected := true;
  end;
  if not rejected then raise exception 'Cross-user media upload was accepted'; end if;
end;
$$;

-- A user cannot write into an unapproved folder or exceed the per-object limit.
do $$
declare rejected_folder boolean := false; rejected_size boolean := false;
begin
  begin
    insert into storage.objects(bucket_id,name,metadata)
    values ('media','00000000-0000-0000-0000-000000000001/other/forbidden.jpg',
            '{"size":1000,"mimetype":"image/jpeg"}'::jsonb);
  exception when others then rejected_folder := true;
  end;
  begin
    insert into storage.objects(bucket_id,name,metadata)
    values ('media','00000000-0000-0000-0000-000000000001/posts/too-large.jpg',
            '{"size":52428801,"mimetype":"image/jpeg"}'::jsonb);
  exception when others then rejected_size := true;
  end;
  if not rejected_folder or not rejected_size then
    raise exception 'Invalid media folder or oversized file was accepted';
  end if;
end;
$$;

-- Reset the first test object, then fill the user's 250 MiB quota exactly.
delete from storage.objects
where bucket_id='media' and name='00000000-0000-0000-0000-000000000001/posts/quota-test.jpg';

do $$
declare i integer; rejected boolean := false; usage record;
begin
  for i in 1..5 loop
    insert into storage.objects(bucket_id,name,metadata)
    values ('media',
      '00000000-0000-0000-0000-000000000001/posts/per-user-' || i || '.jpg',
      '{"size":52428800,"mimetype":"image/jpeg"}'::jsonb);
  end loop;
  select object_count,total_bytes into usage from private.media_usage
  where user_id='00000000-0000-0000-0000-000000000001';
  if usage.object_count <> 5 or usage.total_bytes <> 262144000 then
    raise exception 'Per-user quota accounting is incorrect';
  end if;
  begin
    insert into storage.objects(bucket_id,name,metadata)
    values ('media','00000000-0000-0000-0000-000000000001/posts/per-user-over.jpg',
            '{"size":52428800,"mimetype":"image/jpeg"}'::jsonb);
  exception when others then rejected := true;
  end;
  if not rejected then raise exception 'Per-user quota was exceeded'; end if;
end;
$$;

delete from storage.objects
where bucket_id='media' and name like '00000000-0000-0000-0000-000000000001/posts/per-user-%';

-- Add two more attested users for the project-wide quota test.
insert into auth.users(id,raw_user_meta_data) values
 ('00000000-0000-0000-0000-000000000003','{"age_confirmed":true}'::jsonb),
 ('00000000-0000-0000-0000-000000000004','{"age_confirmed":true}'::jsonb);
insert into public.profiles(id,username,full_name) values
 ('00000000-0000-0000-0000-000000000003','quota-three','Quota Three'),
 ('00000000-0000-0000-0000-000000000004','quota-four','Quota Four');

do $$
declare uid uuid; i integer; rejected boolean := false;
begin
  foreach uid in array array[
    '00000000-0000-0000-0000-000000000001'::uuid,
    '00000000-0000-0000-0000-000000000002'::uuid,
    '00000000-0000-0000-0000-000000000003'::uuid
  ] loop
    perform set_config('request.jwt.claim.sub', uid::text, true);
    perform set_config('request.jwt.claims', jsonb_build_object('sub',uid::text,'role','authenticated','aal','aal1')::text, true);
    for i in 1..5 loop
      insert into storage.objects(bucket_id,name,metadata)
      values ('media',uid::text || '/posts/global-' || i || '.jpg',
              '{"size":52428800,"mimetype":"image/jpeg"}'::jsonb);
    end loop;
  end loop;

  uid := '00000000-0000-0000-0000-000000000004'::uuid;
  perform set_config('request.jwt.claim.sub', uid::text, true);
  perform set_config('request.jwt.claims', jsonb_build_object('sub',uid::text,'role','authenticated','aal','aal1')::text, true);
  begin
    insert into storage.objects(bucket_id,name,metadata)
    values ('media',uid::text || '/posts/global-over.jpg',
            '{"size":52428800,"mimetype":"image/jpeg"}'::jsonb);
  exception when others then rejected := true;
  end;
  if not rejected then raise exception 'Global media quota was exceeded'; end if;
end;
$$;

rollback;
