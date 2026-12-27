-- Candidate migration only. The preflight check found zero duplicate open requests.
-- Enforce one pending/reviewing account-deletion request per normalized email atomically,
-- closing the race between the Edge Function's read-before-insert check.
CREATE UNIQUE INDEX IF NOT EXISTS account_deletion_requests_one_open_per_email_idx
ON public.account_deletion_requests (lower(email))
WHERE status IN ('pending', 'reviewing');
