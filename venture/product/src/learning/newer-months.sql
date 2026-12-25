-- Step 43, version 2 of the learning rules (docs/learning-rules.md), the founder's choice of 25 December 2026: an answer that
-- shows the opposite stops a lesson at once, and the lesson can count again only after three newer finished months agree.
-- In version 1 one opposite answer stopped it for good, so a reviewer's single slip did too.
--
-- The checks in schema.sql stay as they are: they ask these functions. src/learning/dream.ts's weigh() holds the same rule.

-- The newest finished month in which a reviewer answered another account, or refused this one. Reads as the caller.
CREATE FUNCTION lesson_last_opposite(p_match text[], p_account text) RETURNS text LANGUAGE sql STABLE AS $$
  SELECT max(e.month) FROM experience_items i JOIN experience e USING (firm_id, client_id, job_id)
  WHERE e.outcome = 'finished' AND i.source = 'reviewer' AND lesson_matches(i.words, p_match)
    AND ((i.kind = 'answer' AND i.to_account IS DISTINCT FROM p_account) OR (i.kind = 'refused' AND i.to_account = p_account))
$$;
-- The finished jobs that count for a lesson: a reviewer gave this answer, in a month after the last opposite one.
CREATE OR REPLACE FUNCTION lesson_jobs(p_match text[], p_account text) RETURNS text[] LANGUAGE sql STABLE AS $$
  SELECT coalesce(array_agg(DISTINCT i.job_id ORDER BY i.job_id), '{}') FROM experience_items i JOIN experience e USING (firm_id, client_id, job_id)
  WHERE e.outcome = 'finished' AND i.source = 'reviewer' AND i.kind = 'answer' AND i.to_account = p_account AND lesson_matches(i.words, p_match)
    AND e.month > coalesce(lesson_last_opposite(p_match, p_account), '')
$$;
-- Whether an opposite answer still stands against it: fewer than three newer finished jobs agree.
CREATE OR REPLACE FUNCTION lesson_contradicted(p_match text[], p_account text) RETURNS boolean LANGUAGE sql STABLE AS $$
  SELECT lesson_last_opposite(p_match, p_account) IS NOT NULL AND cardinality(lesson_jobs(p_match, p_account)) < 3
$$;
-- The same two refusals as before, in the other order, so a lesson that an opposite answer stops is told so.
CREATE OR REPLACE FUNCTION lesson_check_evidence() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF lesson_contradicted(NEW.match_words, NEW.to_account) THEN
    RAISE EXCEPTION 'LESSON_EVIDENCE: a reviewer''s answer shows the opposite, and fewer than three newer finished jobs agree' USING ERRCODE = 'check_violation';
  END IF;
  IF cardinality(lesson_jobs(NEW.match_words, NEW.to_account)) < 3 OR lesson_jobs(NEW.match_words, NEW.to_account) IS DISTINCT FROM NEW.evidence_jobs THEN
    RAISE EXCEPTION 'LESSON_EVIDENCE: a lesson needs a reviewer''s answer in at least three finished jobs, and must name exactly those' USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END $$;

-- Assumed by Claude:
-- - A month that holds both answers counts as an opposite one.
-- - A lesson already approved comes back by itself: its approval was never taken back.
