-- Temporarily disable all client access to paused Communities and Marketplace features.
-- Service-role backend operations remain available; no rows are deleted or modified.
begin;

do $$
declare
  target_table text;
begin
  foreach target_table in array array['groupes', 'group_messages', 'marketplace_listings'] loop
    if to_regclass(format('public.%I', target_table)) is null then
      raise exception 'Expected paused UGC table public.% does not exist', target_table;
    end if;
    if not coalesce((select c.relrowsecurity from pg_class c where c.oid = to_regclass(format('public.%I', target_table))), false) then
      raise exception 'RLS must be enabled before locking public.%', target_table;
    end if;
  end loop;
end;
$$;

drop policy if exists paused_feature_lock on public.groupes;
create policy paused_feature_lock on public.groupes
  as restrictive for all to anon, authenticated
  using (false) with check (false);

drop policy if exists paused_feature_lock on public.group_messages;
create policy paused_feature_lock on public.group_messages
  as restrictive for all to anon, authenticated
  using (false) with check (false);

drop policy if exists paused_feature_lock on public.marketplace_listings;
create policy paused_feature_lock on public.marketplace_listings
  as restrictive for all to anon, authenticated
  using (false) with check (false);

commit;
