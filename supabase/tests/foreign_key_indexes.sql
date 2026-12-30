-- Ensure all nine foreign-key columns have explicit covering indexes.
do $$
declare
  missing text[];
begin
  select array_agg(required.index_name)
  into missing
  from (values
    ('idx_feature_flags_updated_by'),
    ('idx_moderation_actions_moderator_id'),
    ('idx_comment_reactions_user_id'),
    ('idx_content_reports_reported_user_id'),
    ('idx_content_reports_reporter_id'),
    ('idx_moderation_appeals_reviewed_by'),
    ('idx_posts_moderation_hidden_by'),
    ('idx_profiles_moderation_suspended_by'),
    ('idx_user_reports_reporter_id')
  ) as required(index_name)
  where to_regclass('public.' || required.index_name) is null
    and to_regclass('private.' || required.index_name) is null;

  if missing is not null then
    raise exception 'Missing foreign-key indexes: %', array_to_string(missing, ', ');
  end if;
end;
$$;
