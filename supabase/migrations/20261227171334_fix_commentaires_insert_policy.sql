-- Restore the permissive INSERT policy required alongside the restrictive safety guard.
-- The restrictive policy continues to enforce active accounts and visibility of the target post.
DROP POLICY IF EXISTS commentaires_insert_own ON public.commentaires;
CREATE POLICY commentaires_insert_own
ON public.commentaires
FOR INSERT
TO authenticated
WITH CHECK ((SELECT auth.uid()) = user_id);
