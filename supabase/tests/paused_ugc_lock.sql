-- Contract test for the temporary database-level shutdown of paused UGC features.
begin;

do $$
declare
  target_table text;
begin
  foreach target_table in array array['groupes', 'group_messages', 'marketplace_listings'] loop
    if not exists (
      select 1 from pg_policies
      where schemaname='public' and tablename=target_table
        and policyname='paused_feature_lock'
        and permissive='RESTRICTIVE'
        and cmd='ALL'
        and roles @> array['anon','authenticated']::name[]
        and qual='false'
        and with_check='false'
    ) then
      raise exception 'Missing restrictive paused_feature_lock on public.%', target_table;
    end if;
  end loop;
end;
$$;

-- Confirm that a permissive policy cannot override the restrictive false policy.
set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000001', true);
do $$
begin
  if exists (select 1 from public.groupes) then
    raise exception 'Authenticated client can still read groupes';
  end if;
  if exists (select 1 from public.group_messages) then
    raise exception 'Authenticated client can still read group_messages';
  end if;
  if exists (select 1 from public.marketplace_listings) then
    raise exception 'Authenticated client can still read marketplace_listings';
  end if;

  begin
    insert into public.groupes(nom, createur)
    values ('blocked-test', '00000000-0000-0000-0000-000000000001');
    raise exception 'Authenticated client can still create a group';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into public.group_messages(group_id, sender_id, texte)
    values (gen_random_uuid(), '00000000-0000-0000-0000-000000000001', 'blocked-test');
    raise exception 'Authenticated client can still send a group message';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into public.marketplace_listings(seller_id,title,description,price_xof,category,city)
    values ('00000000-0000-0000-0000-000000000001','blocked-test','blocked-test',1,'other','Abidjan');
    raise exception 'Authenticated client can still publish a listing';
  exception when insufficient_privilege then null;
  end;
end;
$$;
reset role;

rollback;
