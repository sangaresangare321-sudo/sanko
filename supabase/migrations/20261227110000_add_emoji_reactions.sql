-- Persistent emoji reactions for posts and comments.
-- Apply only after Supabase migration history reconciliation and isolated RLS tests.

create table if not exists public.post_reactions (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  emoji text not null check (emoji in ('❤️','😂','😮','😢','🔥','👏','🙏','😍')),
  created_at timestamptz not null default now(),
  constraint post_reactions_one_per_user unique (post_id, user_id)
);

create table if not exists public.comment_reactions (
  id uuid primary key default gen_random_uuid(),
  comment_id uuid not null references public.commentaires(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  emoji text not null check (emoji in ('❤️','😂','😮','😢','🔥','👏','🙏','😍')),
  created_at timestamptz not null default now(),
  constraint comment_reactions_one_per_user unique (comment_id, user_id)
);

create index if not exists post_reactions_post_id_idx on public.post_reactions(post_id);
create index if not exists comment_reactions_comment_id_idx on public.comment_reactions(comment_id);

alter table public.post_reactions enable row level security;
alter table public.comment_reactions enable row level security;

revoke all on public.post_reactions from anon, authenticated;
revoke all on public.comment_reactions from anon, authenticated;
grant select on public.post_reactions to anon, authenticated;
grant select on public.comment_reactions to anon, authenticated;
grant insert, update, delete on public.post_reactions to authenticated;
grant insert, update, delete on public.comment_reactions to authenticated;

create policy post_reactions_select_visible
on public.post_reactions for select to anon, authenticated
using (exists (
  select 1 from public.posts p
  where p.id = post_reactions.post_id
    and p.moderation_hidden_at is null
    and private.can_view_profile(coalesce(p.author_id, p.user_id))
));

create policy post_reactions_insert_owner_visible
on public.post_reactions for insert to authenticated
with check (
  private.is_active_user((select auth.uid()))
  and user_id = (select auth.uid())
  and exists (
    select 1 from public.posts p
    where p.id = post_reactions.post_id
      and p.moderation_hidden_at is null
      and private.can_view_profile(coalesce(p.author_id, p.user_id))
  )
);

create policy post_reactions_update_owner_visible
on public.post_reactions for update to authenticated
using (
  private.is_active_user((select auth.uid()))
  and user_id = (select auth.uid())
  and exists (
    select 1 from public.posts p
    where p.id = post_reactions.post_id
      and p.moderation_hidden_at is null
      and private.can_view_profile(coalesce(p.author_id, p.user_id))
  )
)
with check (
  private.is_active_user((select auth.uid()))
  and user_id = (select auth.uid())
  and exists (
    select 1 from public.posts p
    where p.id = post_reactions.post_id
      and p.moderation_hidden_at is null
      and private.can_view_profile(coalesce(p.author_id, p.user_id))
  )
);

create policy post_reactions_delete_owner
on public.post_reactions for delete to authenticated
using (private.is_active_user((select auth.uid())) and user_id = (select auth.uid()));

create policy comment_reactions_select_visible
on public.comment_reactions for select to anon, authenticated
using (exists (
  select 1
  from public.commentaires c
  join public.posts p on p.id = c.post_id
  where c.id = comment_reactions.comment_id
    and c.moderation_hidden_at is null
    and p.moderation_hidden_at is null
    and private.can_view_profile(coalesce(p.author_id, p.user_id))
));

create policy comment_reactions_insert_owner_visible
on public.comment_reactions for insert to authenticated
with check (
  private.is_active_user((select auth.uid()))
  and user_id = (select auth.uid())
  and exists (
    select 1
    from public.commentaires c
    join public.posts p on p.id = c.post_id
    where c.id = comment_reactions.comment_id
      and c.moderation_hidden_at is null
      and p.moderation_hidden_at is null
      and private.can_view_profile(coalesce(p.author_id, p.user_id))
  )
);

create policy comment_reactions_update_owner_visible
on public.comment_reactions for update to authenticated
using (
  private.is_active_user((select auth.uid()))
  and user_id = (select auth.uid())
  and exists (
    select 1
    from public.commentaires c
    join public.posts p on p.id = c.post_id
    where c.id = comment_reactions.comment_id
      and c.moderation_hidden_at is null
      and p.moderation_hidden_at is null
      and private.can_view_profile(coalesce(p.author_id, p.user_id))
  )
)
with check (
  private.is_active_user((select auth.uid()))
  and user_id = (select auth.uid())
  and exists (
    select 1
    from public.commentaires c
    join public.posts p on p.id = c.post_id
    where c.id = comment_reactions.comment_id
      and c.moderation_hidden_at is null
      and p.moderation_hidden_at is null
      and private.can_view_profile(coalesce(p.author_id, p.user_id))
  )
);

create policy comment_reactions_delete_owner
on public.comment_reactions for delete to authenticated
using (private.is_active_user((select auth.uid())) and user_id = (select auth.uid()));

create policy post_reactions_require_aal2
on public.post_reactions as restrictive for all to authenticated
using (private.has_required_aal())
with check (private.has_required_aal());

create policy comment_reactions_require_aal2
on public.comment_reactions as restrictive for all to authenticated
using (private.has_required_aal())
with check (private.has_required_aal());
