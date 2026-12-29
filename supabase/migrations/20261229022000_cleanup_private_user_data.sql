-- Ensure account deletion removes private diagnostics as well as founder wallet records.
-- The function is intentionally callable only with the Supabase service role.

create or replace function public.delete_private_user_data(p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if coalesce(current_setting('request.jwt.claim.role', true), '') <> 'service_role' then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  delete from private.app_error_events
  where user_id = p_user_id;

  update private.feature_flags
  set updated_by = null
  where updated_by = p_user_id;

  delete from private.founder_ledger_entries e
  using private.founder_wallets w
  where e.wallet_id = w.id and w.founder_id = p_user_id;

  delete from private.founder_payout_requests p
  using private.founder_wallets w
  where p.wallet_id = w.id and w.founder_id = p_user_id;

  delete from private.founder_wallets
  where founder_id = p_user_id;
end;
$function$;

revoke all on function public.delete_private_user_data(uuid) from public, anon, authenticated;
grant execute on function public.delete_private_user_data(uuid) to service_role;
