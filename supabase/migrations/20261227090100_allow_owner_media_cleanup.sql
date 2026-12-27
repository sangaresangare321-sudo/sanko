-- Candidate migration only. Do not apply until migration history is reconciled and reviewed.
-- Supabase Storage deletion must be performed through the Storage API.
-- Limit deletion to objects owned by the authenticated user. Legacy objects without owner_id
-- are eligible only when their first folder is exactly the authenticated user's UUID.
-- Anonymous DML is not part of SANKO's media flow; public reads remain governed by RLS.
REVOKE INSERT, UPDATE, DELETE ON TABLE storage.objects FROM anon;
DROP POLICY IF EXISTS media_delete_owner ON storage.objects;

CREATE POLICY media_delete_owner
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'media'
  AND (storage.foldername(name))[2] = ANY (ARRAY['posts', 'stories', 'profiles'])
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
