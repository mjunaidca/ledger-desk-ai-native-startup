-- Production fault of 25 December 2026: no announcement could be marked as sent.
--
-- Step 30 (src/deletion/schema.sql) made the outbox's guard call erasing_this(), by its short name. The one function
-- that marks a row, outbox_mark_sent() (src/ssor/schema.sql), runs with search_path = pg_catalog, and the guard runs
-- inside it, so there Postgres could not find erasing_this() and refused every mark (42883). Each notice was delivered,
-- never marked, and delivered again.
--
-- The guard now carries its own search_path, as the other functions of step 30 do. What it allows does not change:
-- a row is marked as sent once, and only the eraser of a firm that leaves may delete one.
ALTER FUNCTION outbox_only_sent_once() SET search_path = public, pg_temp;
