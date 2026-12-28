-- Feature switches that gate application routes without a new web deployment.
insert into private.feature_flags(flag_key,enabled,description)
values
 ('videos_enabled',true,'Autoriser l’espace SANKO Vidéos.'),
 ('market_enabled',true,'Autoriser SANKO Marché.'),
 ('messages_enabled',true,'Autoriser la messagerie.'),
 ('communities_enabled',true,'Autoriser les communautés.'),
 ('publishing_enabled',true,'Autoriser la publication de contenus.'),
 ('lives_enabled',true,'Autoriser les directs.')
on conflict(flag_key) do nothing;

create or replace function public.admin_set_feature_flag(flag_name text, flag_value boolean)
returns boolean language plpgsql security definer set search_path = ''
as $$
declare flag_id uuid;
begin
  if auth.uid() is null or not private.is_sanko_admin() then
    raise exception 'Accès réservé à l’administrateur SANKO avec double vérification.';
  end if;
  if flag_name not in ('maintenance_mode','signup_paused','videos_enabled','market_enabled','messages_enabled','communities_enabled','publishing_enabled','lives_enabled') then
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

create or replace function public.get_runtime_controls()
returns jsonb language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'maintenance_mode',coalesce((select enabled from private.feature_flags where flag_key='maintenance_mode'),false),
    'signup_paused',coalesce((select enabled from private.feature_flags where flag_key='signup_paused'),false),
    'videos_enabled',coalesce((select enabled from private.feature_flags where flag_key='videos_enabled'),true),
    'market_enabled',coalesce((select enabled from private.feature_flags where flag_key='market_enabled'),true),
    'messages_enabled',coalesce((select enabled from private.feature_flags where flag_key='messages_enabled'),true),
    'communities_enabled',coalesce((select enabled from private.feature_flags where flag_key='communities_enabled'),true),
    'publishing_enabled',coalesce((select enabled from private.feature_flags where flag_key='publishing_enabled'),true),
    'lives_enabled',coalesce((select enabled from private.feature_flags where flag_key='lives_enabled'),true)
  );
$$;
