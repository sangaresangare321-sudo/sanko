-- MAINTAIN is not needed by browser-facing API roles and can run
-- expensive maintenance operations on application tables.
revoke truncate, references, trigger, maintain
on all tables in schema public
from anon, authenticated;
