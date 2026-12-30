-- Verify signup copies the checkbox attestation to server-managed app_metadata,
-- legacy attestations are migrated, and later user_metadata edits cannot revoke or forge it.
begin;

do $$
begin
  if not exists (
    select 1 from auth.users
    where id = '00000000-0000-0000-0000-000000000001'
      and raw_app_meta_data -> 'age_confirmed' = 'true'::jsonb
  ) then
    raise exception 'Legacy true self-attestation was not backfilled to app_metadata';
  end if;

  if position('raw_app_meta_data' in pg_get_functiondef('private.is_active_user(uuid)'::regprocedure)) = 0
     or position('raw_user_meta_data' in pg_get_functiondef('private.is_active_user(uuid)'::regprocedure)) > 0 then
    raise exception 'is_active_user must use only server-managed app_metadata';
  end if;
end;
$$;

insert into auth.users(id, raw_user_meta_data)
values ('00000000-0000-0000-0000-000000000501', '{"age_confirmed":true}'::jsonb);

insert into public.profiles(id, username, full_name)
values ('00000000-0000-0000-0000-000000000501', 'age-server', 'Age server');

do $$
begin
  if not exists (
    select 1 from auth.users
    where id = '00000000-0000-0000-0000-000000000501'
      and raw_app_meta_data -> 'age_confirmed' = 'true'::jsonb
  ) then
    raise exception 'Signup trigger did not copy age attestation to app_metadata';
  end if;

  if not private.is_active_user('00000000-0000-0000-0000-000000000501') then
    raise exception 'New server-attested user should be active';
  end if;
end;
$$;

-- Editing user_metadata must not alter the server-managed authorization claim.
update auth.users
set raw_user_meta_data = '{}'::jsonb
where id = '00000000-0000-0000-0000-000000000501';

do $$
begin
  if not private.is_active_user('00000000-0000-0000-0000-000000000501') then
    raise exception 'Editing user_metadata unexpectedly changed app_metadata authorization';
  end if;
end;
$$;

rollback;
