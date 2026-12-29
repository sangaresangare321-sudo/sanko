-- Existing accounts without the 13+ self-attestation cannot use active social operations.
begin;

insert into auth.users(id,raw_user_meta_data) values
 ('00000000-0000-0000-0000-000000000301','{"age_confirmed":true}'::jsonb),
 ('00000000-0000-0000-0000-000000000302','{"age_confirmed":true}'::jsonb),
 ('00000000-0000-0000-0000-000000000303','{"age_confirmed":true}'::jsonb);
-- Simulate historical metadata states after account creation, without bypassing the signup trigger.
update auth.users set raw_user_meta_data='{}'::jsonb where id='00000000-0000-0000-0000-000000000301';
update auth.users set raw_user_meta_data='{"age_confirmed":"true"}'::jsonb where id='00000000-0000-0000-0000-000000000303';
insert into public.profiles(id,username,full_name) values
 ('00000000-0000-0000-0000-000000000301','age-pending','Age pending'),
 ('00000000-0000-0000-0000-000000000302','age-confirmed','Age confirmed'),
 ('00000000-0000-0000-0000-000000000303','age-string','Age string');

do $$
begin
  if private.is_active_user('00000000-0000-0000-0000-000000000301') then
    raise exception 'Legacy account without age attestation is active';
  end if;
  if not private.is_active_user('00000000-0000-0000-0000-000000000302') then
    raise exception 'Boolean true age attestation should activate the account';
  end if;
  if private.is_active_user('00000000-0000-0000-0000-000000000303') then
    raise exception 'String true age attestation must not activate the account';
  end if;
end;
$$;

update public.profiles set moderation_suspended_until=now()+interval '1 day'
where id='00000000-0000-0000-0000-000000000302';
do $$
begin
  if private.is_active_user('00000000-0000-0000-0000-000000000302') then
    raise exception 'An actively suspended account should remain inactive';
  end if;
end;
$$;

rollback;
