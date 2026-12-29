-- Minimal disposable PostgreSQL contract for the SANKO social-core migration.
-- This is intentionally not a copy of production data or a replacement for the full schema.
create role anon nologin;
create role authenticated nologin;
create schema auth;
create schema private;
create schema storage;

create or replace function auth.uid()
returns uuid language sql stable
as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
create or replace function private.is_active_user(target_user_id uuid)
returns boolean language sql stable as $$ select target_user_id is not null $$;
create or replace function private.has_required_aal()
returns boolean language sql stable as $$ select true $$;
create or replace function private.can_view_profile(target_user_id uuid)
returns boolean language sql stable as $$ select target_user_id is not null $$;
create or replace function private.is_blocked_between(actor_id uuid, recipient_id uuid)
returns boolean language sql stable as $$ select false $$;
create or replace function storage.foldername(object_name text)
returns text[] language sql immutable as $$ select string_to_array(object_name, '/') $$;

create table public.profiles (
  id uuid primary key, username text, full_name text, avatar_url text, bio text,
  nom text, prenom text, photo text, ville text,
  created_at timestamptz not null default now(), visibilite text not null default 'public'
);
insert into public.profiles(id, username, full_name) values
  ('00000000-0000-0000-0000-000000000001', 'owner', 'Owner'),
  ('00000000-0000-0000-0000-000000000002', 'sender', 'Sender');
create table public.posts (
  id uuid primary key default gen_random_uuid(), author_id uuid, user_id uuid,
  content text, texte text, created_at timestamptz not null default now()
);
create table public.likes (
  id uuid primary key default gen_random_uuid(), user_id uuid not null,
  post_id uuid not null, created_at timestamptz not null default now()
);
create table public.commentaires (
  id uuid primary key default gen_random_uuid(), user_id uuid not null,
  post_id uuid not null, texte text, created_at timestamptz not null default now()
);
create table public.comments (
  id uuid primary key default gen_random_uuid(), user_id uuid not null,
  post_id uuid not null, texte text, created_at timestamptz not null default now()
);
create table public.follows (
  id uuid primary key default gen_random_uuid(), follower_id uuid not null,
  following_id uuid not null, created_at timestamptz not null default now()
);
create table public.messages (
  id uuid primary key default gen_random_uuid(), expediteur_id uuid, destinataire_id uuid,
  texte text, created_at timestamptz not null default now()
);
create table public.notifications (
  id uuid primary key default gen_random_uuid(), user_id uuid not null,
  acteur_id uuid not null, texte text not null, lu boolean not null default false,
  created_at timestamptz not null default now()
);
create table public.user_preferences (
  user_id uuid primary key, notify_comments boolean not null default true,
  notify_likes boolean not null default true, notify_follows boolean not null default true,
  notify_messages boolean not null default true, notify_mentions boolean not null default true
);
create table storage.objects (
  id uuid primary key default gen_random_uuid(), bucket_id text not null, name text not null
);
alter table storage.objects enable row level security;
create or replace function private.can_read_media(object_name text)
returns boolean language sql stable as $media_read$ select true $media_read$;
grant usage on schema private to anon, authenticated;
grant execute on function private.can_read_media(text) to anon, authenticated;
create policy media_read_visible on storage.objects
for select to anon, authenticated
using (bucket_id = 'media' and private.can_read_media(name));

grant usage on schema public, auth, storage to anon, authenticated;
grant insert, select, update, delete on public.profiles, public.posts, public.likes,
  public.commentaires, public.comments, public.follows, public.messages, public.notifications,
  public.user_preferences, storage.objects to authenticated;
