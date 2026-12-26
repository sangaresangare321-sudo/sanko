-- Tighten SECURITY DEFINER helpers: use an empty search_path and explicit EXECUTE grants.
ALTER FUNCTION private.can_read_media(text) SET search_path = '';
ALTER FUNCTION private.can_view_profile(uuid) SET search_path = '';
ALTER FUNCTION private.is_active_user(uuid) SET search_path = '';
ALTER FUNCTION private.is_blocked_between(uuid, uuid) SET search_path = '';
ALTER FUNCTION private.visible_profiles() SET search_path = '';

REVOKE EXECUTE ON FUNCTION private.can_read_media(text) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION private.can_view_profile(uuid) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION private.is_active_user(uuid) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION private.is_blocked_between(uuid, uuid) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION private.visible_profiles() FROM PUBLIC;

GRANT EXECUTE ON FUNCTION private.can_read_media(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION private.can_view_profile(uuid) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION private.is_active_user(uuid) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION private.is_blocked_between(uuid, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION private.visible_profiles() TO anon, authenticated;

-- Trigger-only functions must not be callable as ordinary RPC endpoints.
REVOKE EXECUTE ON FUNCTION private.guard_post_moderation_fields() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION private.guard_profile_moderation_fields() FROM PUBLIC, anon, authenticated;

-- Legacy comments table: require an active signed-in author and a post the author may see.
DROP POLICY IF EXISTS comments_insert_active_visible_guard ON public.comments;
CREATE POLICY comments_insert_active_visible_guard
ON public.comments
AS RESTRICTIVE
FOR INSERT
TO authenticated
WITH CHECK (
  user_id = (SELECT auth.uid())
  AND private.is_active_user((SELECT auth.uid()))
  AND EXISTS (
    SELECT 1
    FROM public.posts p
    WHERE p.id = comments.post_id
      AND private.can_view_profile(COALESCE(p.author_id, p.user_id))
  )
);
