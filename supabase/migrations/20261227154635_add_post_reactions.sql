alter table public.likes
  add column if not exists reaction text not null default '👍';

alter table public.likes
  drop constraint if exists likes_reaction_allowed;

alter table public.likes
  add constraint likes_reaction_allowed
  check (reaction in ('👍', '❤️', '😂', '😮', '😢', '😡'));

create unique index if not exists likes_post_user_unique
  on public.likes (post_id, user_id);
