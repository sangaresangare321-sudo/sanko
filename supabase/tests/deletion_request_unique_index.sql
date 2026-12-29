\set ON_ERROR_STOP on

-- Fresh isolated PostgreSQL 17 database; no production data is used.
CREATE TABLE public.account_deletion_requests (
  id bigint generated always as identity primary key,
  email text not null,
  status text not null,
  created_at timestamptz not null default now()
);

\ir ../migrations/20261229120000_prevent_duplicate_open_deletion_requests.sql

INSERT INTO public.account_deletion_requests (email, status)
VALUES ('test@example.com', 'pending');

DO $$
BEGIN
  BEGIN
    INSERT INTO public.account_deletion_requests (email, status)
    VALUES ('TEST@example.com', 'reviewing');
    RAISE EXCEPTION 'Expected duplicate open request to be rejected';
  EXCEPTION
    WHEN unique_violation THEN
      NULL;
  END;
END
$$;

-- A closed request must not block a future legitimate request.
INSERT INTO public.account_deletion_requests (email, status)
VALUES ('test@example.com', 'completed');

DO $$
BEGIN
  IF (SELECT count(*) FROM public.account_deletion_requests) <> 2 THEN
    RAISE EXCEPTION 'Unexpected deletion request row count';
  END IF;
END
$$;
