-- Read file sizes from both Storage metadata conventions.
-- Some Storage API insert paths expose contentLength before size is populated.
begin;

create or replace function private.media_metadata_size(p_metadata jsonb)
returns bigint
language sql
immutable
set search_path to ''
as $function$
  select coalesce(
    nullif(p_metadata ->> 'size', '')::bigint,
    nullif(p_metadata ->> 'contentLength', '')::bigint,
    nullif(p_metadata ->> 'content_length', '')::bigint,
    nullif(p_metadata #>> '{metadata,size}', '')::bigint,
    0
  );
$function$;

revoke all on function private.media_metadata_size(jsonb) from public, anon, authenticated;

create or replace function private.sync_media_usage()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
declare
  user_limit_bytes constant bigint := 262144000;
  user_limit_objects constant bigint := 200;
  global_limit_bytes constant bigint := 805306368;
  global_limit_objects constant bigint := 1000;
  max_object_bytes constant bigint := 52428800;
  orphan_owner constant uuid := '00000000-0000-0000-0000-000000000000';
  owner_id uuid;
  old_owner_id uuid;
  parts text[];
  old_parts text[];
  folder_name text;
  new_size bigint;
  old_size bigint;
  byte_delta bigint;
  object_delta bigint;
  user_bytes bigint := 0;
  user_objects bigint := 0;
  global_bytes bigint := 0;
  global_objects bigint := 0;
  service_role boolean := coalesce(auth.jwt() ->> 'role', '') = 'service_role';
begin
  if tg_op = 'DELETE' then
    if old.bucket_id <> 'media' then return old; end if;
    parts := storage.foldername(old.name);
    if parts is null or array_length(parts, 1) < 2
       or parts[1] !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
       or parts[2] not in ('posts', 'stories', 'profiles') then
      owner_id := orphan_owner;
    else
      owner_id := parts[1]::uuid;
    end if;
    old_size := private.media_metadata_size(old.metadata);
    perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('sanness-media-quota', 0));
    update private.media_usage
       set object_count = greatest(object_count - 1, 0),
           total_bytes = greatest(total_bytes - old_size, 0),
           updated_at = pg_catalog.now()
     where user_id = owner_id;
    delete from private.media_usage where user_id = owner_id and object_count = 0;
    return old;
  end if;

  if tg_op = 'UPDATE' and old.bucket_id = 'media' and new.bucket_id <> 'media' then
    parts := storage.foldername(old.name);
    if parts is null or array_length(parts, 1) < 2
       or parts[1] !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
       or parts[2] not in ('posts', 'stories', 'profiles') then
      owner_id := orphan_owner;
    else
      owner_id := parts[1]::uuid;
    end if;
    old_size := private.media_metadata_size(old.metadata);
    perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('sanness-media-quota', 0));
    update private.media_usage
       set object_count = greatest(object_count - 1, 0),
           total_bytes = greatest(total_bytes - old_size, 0),
           updated_at = pg_catalog.now()
     where user_id = owner_id;
    delete from private.media_usage where user_id = owner_id and object_count = 0;
    return new;
  end if;

  if new.bucket_id <> 'media' then return new; end if;
  parts := storage.foldername(new.name);
  if parts is null or array_length(parts, 1) < 2
     or parts[1] !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    raise exception 'Chemin média invalide.' using errcode = '22023';
  end if;

  owner_id := parts[1]::uuid;
  folder_name := parts[2];
  if folder_name not in ('posts', 'stories', 'profiles') then
    raise exception 'Dossier média non autorisé.' using errcode = '42501';
  end if;
  if auth.uid() is distinct from owner_id and not service_role then
    raise exception 'Un utilisateur ne peut téléverser que ses propres médias.' using errcode = '42501';
  end if;
  if not private.is_active_user(owner_id) then
    raise exception 'Compte inactif ou attestation requise.' using errcode = '42501';
  end if;

  new_size := private.media_metadata_size(new.metadata);
  if new_size <= 0 or new_size > max_object_bytes then
    raise exception 'Taille du fichier absente, invalide ou supérieure à la limite de 50 Mio.' using errcode = '22023';
  end if;

  if tg_op = 'UPDATE' and old.bucket_id = 'media' then
    old_parts := storage.foldername(old.name);
    if old_parts is null or array_length(old_parts, 1) < 2
       or old_parts[1] !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
       or old_parts[2] not in ('posts', 'stories', 'profiles') then
      old_owner_id := orphan_owner;
    else
      old_owner_id := old_parts[1]::uuid;
    end if;
    if old_owner_id is distinct from owner_id then
      raise exception 'Le propriétaire d’un média ne peut pas être modifié.' using errcode = '42501';
    end if;
    old_size := private.media_metadata_size(old.metadata);
    object_delta := 0;
  else
    old_size := 0;
    object_delta := 1;
  end if;
  byte_delta := new_size - old_size;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('sanness-media-quota', 0));
  select coalesce(u.object_count, 0), coalesce(u.total_bytes, 0)
    into user_objects, user_bytes
    from private.media_usage u where u.user_id = owner_id;
  if not found then
    user_objects := 0;
    user_bytes := 0;
  end if;
  select coalesce(sum(u.object_count), 0), coalesce(sum(u.total_bytes), 0)
    into global_objects, global_bytes
    from private.media_usage u;

  if user_objects + object_delta > user_limit_objects
     or user_bytes + byte_delta > user_limit_bytes then
    raise exception 'Quota média personnel atteint (250 Mio ou 200 fichiers).' using errcode = '54000';
  end if;
  if global_objects + object_delta > global_limit_objects
     or global_bytes + byte_delta > global_limit_bytes then
    raise exception 'Capacité média globale atteinte. Réessayez plus tard.' using errcode = '54000';
  end if;

  insert into private.media_usage (user_id, object_count, total_bytes, updated_at)
  values (owner_id, object_delta, greatest(byte_delta, 0), pg_catalog.now())
  on conflict (user_id) do update
     set object_count = private.media_usage.object_count + object_delta,
         total_bytes = private.media_usage.total_bytes + byte_delta,
         updated_at = pg_catalog.now();
  return new;
end;
$function$;

comment on function private.media_metadata_size(jsonb) is
  'Reads file size from supported Supabase Storage metadata keys.';
comment on function private.sync_media_usage() is
  'Maintains media quotas using size or contentLength metadata, with security checks.';

commit;
