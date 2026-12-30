-- Keep the internal media quota ledger inaccessible to API roles.
-- The storage.objects trigger runs this function as its postgres owner.
ALTER TABLE private.media_usage ENABLE ROW LEVEL SECURITY;
