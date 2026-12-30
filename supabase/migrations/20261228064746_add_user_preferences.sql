create table if not exists public.user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  theme text not null default 'dark' check (theme in ('dark','light','system')),
  language text not null default 'fr' check (language in ('fr','en')),
  text_size text not null default 'normal' check (text_size in ('small','normal','large')),
  autoplay_videos boolean not null default true,
  notify_messages boolean not null default true,
  notify_comments boolean not null default true,
  notify_mentions boolean not null default true,
  notify_likes boolean not null default true,
  notify_follows boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.user_preferences enable row level security;
revoke all on table public.user_preferences from anon;
grant select, insert, update, delete on table public.user_preferences to authenticated;

drop policy if exists user_preferences_select_own on public.user_preferences;
create policy user_preferences_select_own on public.user_preferences
for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists user_preferences_insert_own on public.user_preferences;
create policy user_preferences_insert_own on public.user_preferences
for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists user_preferences_update_own on public.user_preferences;
create policy user_preferences_update_own on public.user_preferences
for update to authenticated using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists user_preferences_delete_own on public.user_preferences;
create policy user_preferences_delete_own on public.user_preferences
for delete to authenticated using ((select auth.uid()) = user_id);

drop policy if exists user_preferences_aal2_guard on public.user_preferences;
create policy user_preferences_aal2_guard on public.user_preferences
as restrictive for all to authenticated
using (private.has_required_aal())
with check (private.has_required_aal());
