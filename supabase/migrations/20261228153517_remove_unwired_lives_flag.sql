-- Do not expose a direct/live flag until the corresponding route can be gated independently.
delete from private.feature_flags where flag_key='lives_enabled';
create or replace function private.admin_set_feature_flag(flag_name text, flag_value boolean)
returns boolean language plpgsql security definer set search_path = ''
as $$
declare flag_id uuid;
begin
  if auth.uid() is null or not private.is_sanko_admin() then
    raise exception 'Accès réservé à l’administrateur SANKO avec double vérification.';
  end if;
  if flag_name not in ('maintenance_mode','signup_paused','videos_enabled','market_enabled','messages_enabled','communities_enabled','publishing_enabled') then
    raise exception 'Interrupteur inconnu';
  end if;
  insert into private.feature_flags(flag_key,enabled,updated_by,updated_at)
  values(flag_name,flag_value,auth.uid(),now())
  on conflict(flag_key) do update set enabled=excluded.enabled,updated_by=excluded.updated_by,updated_at=now()
  returning id into flag_id;
  insert into private.moderation_actions(moderator_id,action,target_type,target_id)
  values(auth.uid(),case when flag_value then 'enable_flag' else 'disable_flag' end,'feature_flag',flag_id);
  return true;
end;
$$;
