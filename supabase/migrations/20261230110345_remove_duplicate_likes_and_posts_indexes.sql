-- Remove exact duplicate indexes without removing the unique constraint or used feed index.
begin;
drop index if exists public.likes_post_user_unique;
drop index if exists public.posts_created_at_desc_idx;
commit;
