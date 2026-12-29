-- Tests for the service-role-only private-data cleanup RPC.
begin;

do $$
begin
  if to_regprocedure('public.delete_private_user_data(uuid)') is null then
    raise exception 'delete_private_user_data RPC is missing';
  end if;
  if not has_function_privilege('service_role', 'public.delete_private_user_data(uuid)', 'EXECUTE') then
    raise exception 'service_role must be allowed to call delete_private_user_data';
  end if;
  if has_function_privilege('anon', 'public.delete_private_user_data(uuid)', 'EXECUTE')
     or has_function_privilege('authenticated', 'public.delete_private_user_data(uuid)', 'EXECUTE') then
    raise exception 'public clients must not be allowed to call delete_private_user_data';
  end if;
  if not exists (
    select 1 from pg_proc
    where oid = 'public.delete_private_user_data(uuid)'::regprocedure
      and prosecdef
  ) then
    raise exception 'delete_private_user_data must be SECURITY DEFINER';
  end if;
end;
$$;

insert into auth.users(id, raw_user_meta_data)
values ('00000000-0000-0000-0000-000000000091', '{"age_confirmed":true}'::jsonb);

insert into private.app_error_events(user_id, route, message)
values ('00000000-0000-0000-0000-000000000091', '/profil', 'private test diagnostic');

insert into private.feature_flags(id, flag_key, enabled, description, updated_by)
values (
  '00000000-0000-0000-0000-000000000092',
  'test-flag',
  true,
  'disposable test flag',
  '00000000-0000-0000-0000-000000000091'
);

insert into private.founder_wallets(id, founder_id)
values (
  '00000000-0000-0000-0000-000000000093',
  '00000000-0000-0000-0000-000000000091'
);

insert into private.founder_ledger_entries(id, wallet_id)
values (
  '00000000-0000-0000-0000-000000000094',
  '00000000-0000-0000-0000-000000000093'
);

insert into private.founder_payout_requests(id, wallet_id)
values (
  '00000000-0000-0000-0000-000000000095',
  '00000000-0000-0000-0000-000000000093'
);

set local role service_role;
select set_config('request.jwt.claim.role', 'service_role', true);
select public.delete_private_user_data('00000000-0000-0000-0000-000000000091');
reset role;

do $$
begin
  if exists (select 1 from private.app_error_events where user_id='00000000-0000-0000-0000-000000000091') then
    raise exception 'private error diagnostics were not deleted';
  end if;
  if exists (select 1 from private.founder_ledger_entries where id='00000000-0000-0000-0000-000000000094') then
    raise exception 'founder ledger entries were not deleted';
  end if;
  if exists (select 1 from private.founder_payout_requests where id='00000000-0000-0000-0000-000000000095') then
    raise exception 'founder payout requests were not deleted';
  end if;
  if exists (select 1 from private.founder_wallets where id='00000000-0000-0000-0000-000000000093') then
    raise exception 'founder wallet was not deleted';
  end if;
  if (select updated_by from private.feature_flags where id='00000000-0000-0000-0000-000000000092') is not null then
    raise exception 'feature flag actor reference was not anonymized';
  end if;
end;
$$;

set local role authenticated;
select set_config('request.jwt.claim.role', 'authenticated', true);
do $$
begin
  begin
    perform public.delete_private_user_data('00000000-0000-0000-0000-000000000091');
    raise exception 'authenticated user unexpectedly called private cleanup';
  exception when insufficient_privilege then
    null;
  end;
end;
$$;
reset role;

rollback;
