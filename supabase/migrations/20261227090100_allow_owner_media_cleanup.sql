-- Candidate migration only. Do not apply until migration history is reconciled and reviewed.
-- Supabase Storage deletion must be performed through the Storage API.
-- Limit deletion to objects owned by the authenticated user. Legacy objects without owner_id
-- are eligible only when their first folder is exactly the authenticated user's UUID.
DROP POLICY IF EXISTS media_delete_owner ON storage.objects;

CREATE POLICY media_delete_owner
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'media'
  AND (
    owner_id = (SELECT auth.uid()::text)
    OR (
      owner_id IS NULL
      AND (storage.foldername(name))[1] = (SELECT auth.uid()::text)
    )
  )
  AND private.is_active_user((SELECT auth.uid()))
  AND private.has_required_aal()
);
