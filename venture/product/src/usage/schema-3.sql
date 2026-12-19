-- Step 26, item 6 of the founder's brief (19 December 2026): rehearsal firms. Run after the two usage parts
-- (src/usage/schema.sql and schema-2.sql), in one transaction.
--
--   door_firms.rehearsal  The founder's mark on a firm run with an AI-played client ("Rehearsal with an AI-played
--                         client, not a pilot"). Unlike the students' and friends' mark, a rehearsal firm is in NO
--                         number: the weekly report leaves it out of both its runs and says how much it left out, and
--                         metrics.md's counts never include it. Set only by the founder (scripts/founder-marks.sh, as the
--                         database's owner); the Worker's role reads the firm record and cannot change it. The report
--                         reads the mark each time it runs, so a firm marked late is left out of its past weeks too.

ALTER TABLE door_firms ADD COLUMN rehearsal boolean NOT NULL DEFAULT false;
-- The report's role already reads every firm's ID and students' mark (schema-2.sql's policy); it reads this mark too,
-- and still nothing else of the firm record. The last statement is the part's marker (src/db/dev-setup.ts).
GRANT SELECT (rehearsal) ON door_firms TO usage_reporter;

-- Assumed by Claude:
-- - A rehearsal is a firm-level mark: every client of a rehearsal firm is a rehearsal client. A real firm that also
--   rehearses would do it in a second firm of its own, so its real work is never left out.
-- - Changing the mark is an UPDATE by the owner, so the record keeps no history of when a firm was marked.
