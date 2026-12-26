-- Step 44: what the third look at the releases found (Codex, 25 December 2026). No learning numbers of a real firm are set on
-- production before this part is in:
--   a check that finds something in very many lessons is kept too: the key holds a short print of the list, not the list
--   a critical error in a month whose trial was cancelled never takes back the release it began with, whatever the month has now
--
-- Applied once, as the owner, after release-fixes.sql and before the code. The Worker of release-fixes.sql runs on it unchanged.
GRANT CREATE ON SCHEMA public TO release_keeper;

-- ----- a release's check -----
-- Always as long, however many lessons, and the same in any order. The digest of a text and an ID's own text never change, which
-- the database can't see for itself, so this says it.
CREATE FUNCTION lesson_list_print(p_ids uuid[]) RETURNS text LANGUAGE sql IMMUTABLE SET search_path = pg_catalog, pg_temp AS $$
  SELECT md5(coalesce(string_agg(i::text, ',' ORDER BY i), '')) FROM unnest(p_ids) i
$$;
REVOKE ALL ON FUNCTION lesson_list_print(uuid[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION lesson_list_print(uuid[]) TO lesson_gate;
ALTER TABLE release_checks DROP CONSTRAINT release_checks_pkey;
ALTER TABLE release_checks ADD COLUMN unclean_print text NOT NULL GENERATED ALWAYS AS (lesson_list_print(unclean_lessons)) STORED;
ALTER TABLE release_checks ADD PRIMARY KEY (firm_id, client_id, release_no, set_version, cases, passed, unclean_print);

-- ----- a critical error in a month -----
-- A month whose trial was cancelled went on with the release in use, which may have changed since, or be gone, or be the very one it
-- began with, tried again. Nothing says which one the wrong suggestion came from, so the person does.
CREATE OR REPLACE FUNCTION release_report_critical(p_yes uuid, p_job text) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE f text := release_turn(); c text := current_setting('app.client_id', true); who text := lesson_signoff_use(p_yes, 'critical', c, p_job); no integer; has integer; cancelled boolean; first boolean; r record;
BEGIN
  IF NOT release_person(who) OR NOT EXISTS (SELECT 1 FROM door_assignments a WHERE a.firm_id = f AND a.client_id = c AND a.user_id = who) THEN
    RAISE EXCEPTION 'RELEASE_NOT_ALLOWED: only a reviewer who works on this client reports an error in its month' USING ERRCODE = 'insufficient_privilege';
  END IF;
  SELECT j.release_no, j.release_no = j.trial_no AND release_trial_cancelled(j.release_no, release_trial_start(j.trial_no, j.trial_n, j.at)) INTO no, cancelled FROM release_jobs j WHERE j.firm_id = f AND j.client_id = c AND j.job_id = p_job;
  IF no IS NULL THEN RETURN 'unknown job'; END IF;
  INSERT INTO release_critical (firm_id, client_id, job_id, reported_by) VALUES (f, c, p_job, who) ON CONFLICT DO NOTHING;
  first := FOUND;
  -- The same press twice: the first one took it back.
  IF NOT first AND EXISTS (SELECT 1 FROM release_events e WHERE e.firm_id = f AND e.kind = 'rollback' AND e.release_no = no AND e.why = 'critical') THEN RETURN 'already'; END IF;
  has := release_job_has(p_job);
  IF cancelled OR (has <> no AND has <> 0) THEN
    SELECT * INTO r FROM release_now();
    -- With nothing in use and nothing being tried there is none to choose.
    RETURN CASE WHEN r.active_no = 0 AND r.canary_no IS NULL THEN 'not in use' ELSE 'more than one' END;
  END IF;
  RETURN CASE WHEN no = 0 THEN 'recorded' ELSE release_back(who, no, 'critical') END;
END $$;
-- This function's owner is release_keeper, and stays so when it is replaced.
REVOKE CREATE ON SCHEMA public FROM release_keeper;

-- Assumed by Claude:
-- - A month that began on a release which was then taken back got only releases that were in use after it. With none in use now, each
--   of them was taken back too, so there is nothing left to stop.
