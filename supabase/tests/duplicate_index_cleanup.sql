-- Ensure duplicate indexes are removed while their useful counterparts remain.
do $$
begin
  if to_regclass('public.likes_post_user_unique') is not null then
    raise exception 'Duplicate likes index was not removed';
  end if;
  if to_regclass('public.posts_created_at_desc_idx') is not null then
    raise exception 'Unused duplicate posts index was not removed';
  end if;
  if to_regclass('public.likes_post_id_user_id_key') is null then
    raise exception 'Unique constraint index for likes must remain';
  end if;
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.likes'::regclass
      and conname = 'likes_post_id_user_id_key'
      and contype = 'u'
  ) then
    raise exception 'Unique constraint on (post_id, user_id) must remain';
  end if;
  if to_regclass('public.idx_posts_created_at') is null then
    raise exception 'Used posts feed index must remain';
  end if;
end;
$$;
