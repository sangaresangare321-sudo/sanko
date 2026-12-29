-- Preserve moderation audit records while allowing an account to be deleted.
-- Actor references are anonymized to NULL; the audit events themselves remain.
begin;

alter table private.feature_flags
  drop constraint if exists feature_flags_updated_by_fkey;
alter table private.feature_flags
  add constraint feature_flags_updated_by_fkey
  foreign key (updated_by) references auth.users(id) on delete set null;

alter table private.moderation_actions
  alter column moderator_id drop not null;
alter table private.moderation_actions
  drop constraint if exists moderation_actions_moderator_id_fkey;
alter table private.moderation_actions
  add constraint moderation_actions_moderator_id_fkey
  foreign key (moderator_id) references auth.users(id) on delete set null;

alter table public.moderation_appeals
  drop constraint if exists moderation_appeals_reviewed_by_fkey;
alter table public.moderation_appeals
  add constraint moderation_appeals_reviewed_by_fkey
  foreign key (reviewed_by) references auth.users(id) on delete set null;

comment on column private.moderation_actions.moderator_id is
  'NULL when the moderator account has been deleted; the audit event is retained.';
comment on column public.moderation_appeals.reviewed_by is
  'NULL when the reviewing moderator account has been deleted.';

commit;
