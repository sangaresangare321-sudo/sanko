-- Add covering indexes for foreign keys flagged by the database advisor.
-- These help user deletion and moderation updates avoid scanning referencing tables.
begin;
create index if not exists idx_feature_flags_updated_by
  on private.feature_flags (updated_by);
create index if not exists idx_moderation_actions_moderator_id
  on private.moderation_actions (moderator_id);
create index if not exists idx_comment_reactions_user_id
  on public.comment_reactions (user_id);
create index if not exists idx_content_reports_reported_user_id
  on public.content_reports (reported_user_id);
create index if not exists idx_content_reports_reporter_id
  on public.content_reports (reporter_id);
create index if not exists idx_moderation_appeals_reviewed_by
  on public.moderation_appeals (reviewed_by);
create index if not exists idx_posts_moderation_hidden_by
  on public.posts (moderation_hidden_by);
create index if not exists idx_profiles_moderation_suspended_by
  on public.profiles (moderation_suspended_by);
create index if not exists idx_user_reports_reporter_id
  on public.user_reports (reporter_id);
commit;
