-- A deleted moderator must not block account deletion or erase audit history.
begin;

insert into auth.users(id,raw_user_meta_data) values
 ('00000000-0000-0000-0000-000000000201','{"age_confirmed":true}'::jsonb),
 ('00000000-0000-0000-0000-000000000202','{"age_confirmed":true}'::jsonb);

insert into private.feature_flags(id,flag_key,enabled,description,updated_by)
values ('00000000-0000-0000-0000-000000000203','audit-test-flag',true,'test flag','00000000-0000-0000-0000-000000000201');
insert into private.moderation_actions(id,moderator_id,action,target_type,target_id)
values ('00000000-0000-0000-0000-000000000204','00000000-0000-0000-0000-000000000201','test_action','test','00000000-0000-0000-0000-000000000202');
insert into public.moderation_appeals(id,user_id,decision_reference,explanation,reviewed_by)
values ('00000000-0000-0000-0000-000000000205','00000000-0000-0000-0000-000000000202','test-decision','Test appeal explanation for reviewer deletion.','00000000-0000-0000-0000-000000000201');

delete from auth.users where id='00000000-0000-0000-0000-000000000201';

do $$
begin
  if exists (select 1 from auth.users where id='00000000-0000-0000-0000-000000000201') then
    raise exception 'Moderator Auth account was not deleted';
  end if;
  if not exists (select 1 from private.moderation_actions where id='00000000-0000-0000-0000-000000000204' and moderator_id is null) then
    raise exception 'Moderation audit event was not preserved with anonymized actor';
  end if;
  if not exists (select 1 from public.moderation_appeals where id='00000000-0000-0000-0000-000000000205' and reviewed_by is null) then
    raise exception 'Appeal was not preserved with anonymized reviewer';
  end if;
  if not exists (select 1 from private.feature_flags where id='00000000-0000-0000-0000-000000000203' and updated_by is null) then
    raise exception 'Feature flag was not preserved with anonymized updater';
  end if;
end;
$$;

rollback;
