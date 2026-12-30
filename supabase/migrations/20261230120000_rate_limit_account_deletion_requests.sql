-- Serialize public deletion requests and limit each email to three requests per rolling 24 hours.
create or replace function public.submit_account_deletion_request(
  p_email text,
  p_username text,
  p_details text
)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
declare
  normalized_email text := pg_catalog.lower(pg_catalog.btrim(coalesce(p_email, '')));
  recent_count integer;
begin
  if normalized_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
     or pg_catalog.length(normalized_email) > 254 then
    raise exception 'invalid email' using errcode = '22023';
  end if;
  if pg_catalog.length(coalesce(p_username, '')) > 80
     or pg_catalog.length(coalesce(p_details, '')) > 1000 then
    raise exception 'request fields too long' using errcode = '22023';
  end if;

  -- Serialize requests for the same normalized email to make the limit race-safe.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(normalized_email, 0));

  if exists (
    select 1
    from public.account_deletion_requests r
    where pg_catalog.lower(r.email) = normalized_email
      and r.status in ('pending', 'reviewing')
  ) then
    return;
  end if;

  select count(*)::integer
    into recent_count
    from public.account_deletion_requests r
   where pg_catalog.lower(r.email) = normalized_email
     and r.created_at >= pg_catalog.now() - interval '24 hours';

  if recent_count >= 3 then
    return;
  end if;

  insert into public.account_deletion_requests(email, username, details)
  values (
    normalized_email,
    pg_catalog.left(pg_catalog.btrim(coalesce(p_username, '')), 80),
    pg_catalog.left(pg_catalog.btrim(coalesce(p_details, '')), 1000)
  );
end;
$function$;

revoke all on function public.submit_account_deletion_request(text, text, text)
  from public, anon, authenticated;
grant execute on function public.submit_account_deletion_request(text, text, text)
  to service_role;

comment on function public.submit_account_deletion_request(text, text, text) is
  'Server-only, race-safe account deletion intake. Returns the same empty result for accepted, duplicate, and rate-limited requests to prevent enumeration.';
