-- Restore the permissive INSERT policy required alongside the restrictive identity guard.
-- The restrictive policies continue to enforce active accounts, matching author/user IDs,
-- and the required MFA assurance level.
DROP POLICY IF EXISTS posts_insert_own ON public.posts;
CREATE POLICY posts_insert_own
ON public.posts
FOR INSERT
TO authenticated
WITH CHECK (
  (SELECT auth.uid()) = author_id
  OR (SELECT auth.uid()) = user_id
);
