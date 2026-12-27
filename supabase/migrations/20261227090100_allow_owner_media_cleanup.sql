-- Candidate migration only. Do not apply until migration history is reconciled and reviewed.
-- Supabase Storage deletion must be performed through the Storage API.
-- Limit deletion to objects created by the authenticated owner in SANKO's private media bucket.
DROP POLICY IF EXISTS media_delete_owner ON storage.objects;

CREATE POLICY media_delete_owner
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'media'
  AND owner_id = (SELECT auth.uid()::text)
  AND private.is_active_user((SELECT auth.uid()))
  AND private.has_required_aal()
);
