-- Browser-facing roles need row-level CRUD only. DDL-level table privileges bypass RLS.
revoke truncate, trigger, references
on table public.comment_reactions
from anon, authenticated;

revoke truncate, trigger, references
on table public.user_preferences
from authenticated;
