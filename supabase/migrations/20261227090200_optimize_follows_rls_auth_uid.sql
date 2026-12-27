-- Candidate migration only. Apply only after migration history reconciliation and policy review.
-- Preserve existing authorization semantics while evaluating auth.uid() once per statement,
-- rather than repeatedly for every row examined by RLS.

DROP POLICY IF EXISTS follows_delete_owner_active ON public.follows;
CREATE POLICY follows_delete_owner_active
ON public.follows
FOR DELETE
TO authenticated
USING (
  private.is_active_user((SELECT auth.uid()))
  AND follower_id = (SELECT auth.uid())
);

DROP POLICY IF EXISTS follows_insert_secure ON public.follows;
CREATE POLICY follows_insert_secure
ON public.follows
FOR INSERT
TO authenticated
WITH CHECK (
  private.is_active_user((SELECT auth.uid()))
  AND follower_id = (SELECT auth.uid())
  AND following_id IS NOT NULL
  AND following_id <> (SELECT auth.uid())
  AND NOT private.is_blocked_between((SELECT auth.uid()), following_id)
  AND private.can_view_profile(following_id)
);

DROP POLICY IF EXISTS follows_select_visible_profiles ON public.follows;
CREATE POLICY follows_select_visible_profiles
ON public.follows
FOR SELECT
TO anon, authenticated
USING (
  (
    (SELECT auth.uid()) IS NOT NULL
    AND (
      follower_id = (SELECT auth.uid())
      OR following_id = (SELECT auth.uid())
    )
  )
  OR (
    private.can_view_profile(follower_id)
    AND private.can_view_profile(following_id)
  )
);
