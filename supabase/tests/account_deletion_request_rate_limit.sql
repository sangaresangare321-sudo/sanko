-- Verify the service-only account deletion intake is idempotent and rate-limited.
begin;

set local role service_role;
select public.submit_account_deletion_request('Limit-Test@example.com','limit-user','first');

-- The test harness owner advances the row to completed between submissions.
reset role;
update public.account_deletion_requests
set status='completed'
where lower(email)='limit-test@example.com';

set local role service_role;
select public.submit_account_deletion_request('Limit-Test@example.com','limit-user','second');
reset role;
update public.account_deletion_requests
set status='completed'
where lower(email)='limit-test@example.com';

set local role service_role;
select public.submit_account_deletion_request('Limit-Test@example.com','limit-user','third');
reset role;
update public.account_deletion_requests
set status='completed'
where lower(email)='limit-test@example.com';

set local role service_role;
select public.submit_account_deletion_request('Limit-Test@example.com','limit-user','fourth');

reset role;
do $$
begin
  if (select count(*) from public.account_deletion_requests where lower(email)='limit-test@example.com') <> 3 then
    raise exception 'Per-email rolling 24-hour limit did not stop the fourth request';
  end if;
end;
$$;

set local role service_role;
select public.submit_account_deletion_request('Pending-Test@example.com','pending-user','first');
select public.submit_account_deletion_request('Pending-Test@example.com','pending-user','duplicate');

reset role;
do $$
begin
  if (select count(*) from public.account_deletion_requests where lower(email)='pending-test@example.com') <> 1 then
    raise exception 'Duplicate pending request was not idempotent';
  end if;
end;
$$;

set local role authenticated;
do $$
declare rejected boolean := false;
begin
  begin
    perform public.submit_account_deletion_request('blocked@example.com','blocked','');
  exception when insufficient_privilege then
    rejected := true;
  end;
  if not rejected then raise exception 'Authenticated users must not execute the service-only intake RPC'; end if;
end;
$$;

rollback;
