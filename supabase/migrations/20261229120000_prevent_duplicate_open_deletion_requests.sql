-- Close the concurrent read-before-insert race for external deletion requests.
-- Only one pending/reviewing request per normalized email is allowed.
CREATE UNIQUE INDEX IF NOT EXISTS account_deletion_requests_one_open_per_email_idx
ON public.account_deletion_requests (lower(email))
WHERE status IN ('pending', 'reviewing');
