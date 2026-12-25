-- Step 44: what a second AI (Codex) found in releases.sql on 25 December 2026. That part was applied already, so its functions are
-- replaced here and not edited there. Each keeps its name, its owner and who may call it.
--
--   a check that fails counts, also after one that passed on the same cases
--   a trial that ended because the release under it was taken back ends for the jobs that began in it too
--   a release tried a second time is compared on the jobs of that second trial only
--   no verdict of "no worse" while the review minutes of a side are not known
--   a week whose paid dream was never saved counts as a week with nothing passing
--
-- And what it found when it read those changes, the same day:
--   a failed check, or a new test case, and a promotion wait for each other
--   a month's first look-up waits for a release that is being changed, and keeps which trial it began in
--   a critical error in a month that had more than one release takes none of them back by itself
--   a check keeps which lessons the privacy filter found something in
--
-- Run after src/learning/release-why.sql (src/db/dev-setup.ts PARTS). The Worker of before this part runs on it too, with one
-- fault: after a pass and a failure on the same cases its page may say "passed". The database still refuses the trial.

GRANT CREATE ON SCHEMA public TO release_keeper;

-- ----- a release's check -----
-- A pass and a failure can now stand side by side for the same cases. Before, the first answer was the only one kept, so a
-- privacy filter that began to let details through could not stop a release that had passed the day before.
ALTER TABLE release_checks DROP CONSTRAINT release_checks_pkey;
-- Which lessons the filter found something in: the page stops showing their words (src/learning/page.ts). In the key too, because a
-- failure for another reason may already stand.
ALTER TABLE release_checks ADD COLUMN unclean_lessons uuid[] NOT NULL DEFAULT '{}' CHECK (cardinality(unclean_lessons) <= unclean);
ALTER TABLE release_checks ADD PRIMARY KEY (firm_id, client_id, release_no, set_version, cases, passed, unclean_lessons);
-- A check's answer and a new test case wait for the firm's releases, as a promotion does. So whichever comes first is seen by the
-- other: a promotion can't go through on yesterday's pass while today's failure is being written.
CREATE FUNCTION release_turn_first() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  PERFORM pg_advisory_xact_lock(hashtextextended('release:' || NEW.firm_id, 44));
  RETURN NEW;
END $$;
CREATE TRIGGER release_turn_first BEFORE INSERT ON release_checks FOR EACH ROW EXECUTE FUNCTION release_turn_first();
CREATE TRIGGER release_turn_first BEFORE INSERT ON lesson_cases FOR EACH ROW EXECUTE FUNCTION release_turn_first();
-- Each client in the release, with every check on today's cases: one failure is a no. Null: not checked since the cases changed.
CREATE OR REPLACE FUNCTION release_checked(p_no integer) RETURNS TABLE (client_id text, passed boolean) LANGUAGE sql STABLE AS $$
  SELECT l.client_id, (SELECT bool_and(k.passed AND k.lessons = l.n) FROM release_checks k WHERE k.firm_id = current_setting('app.firm_id', true) AND k.release_no = p_no
    AND k.client_id = l.client_id AND k.set_version = today.set_version AND k.cases = today.cases)
  FROM (SELECT x.client_id, count(*) AS n FROM release_lessons x WHERE x.firm_id = current_setting('app.firm_id', true) AND x.release_no = p_no GROUP BY x.client_id) l
  CROSS JOIN LATERAL (
    SELECT coalesce(max(c.set_version), 0) AS set_version, count(*) AS cases FROM lesson_cases c WHERE c.firm_id = current_setting('app.firm_id', true) AND c.client_id = l.client_id AND c.split = 'held_out'
      AND c.set_version = (SELECT max(v.set_version) FROM lesson_cases v WHERE v.firm_id = c.firm_id AND v.client_id = c.client_id)
  ) today
$$;

-- ----- which release a job gets -----
-- The line that started the trial a job began in. The clock can't say it for sure: a job and a release's change can overlap. Jobs of
-- before this part have no number, and for them the clock is all there is.
ALTER TABLE release_jobs ADD COLUMN trial_n integer;
CREATE FUNCTION release_trial_start(p_no integer, p_n integer, p_at timestamptz) RETURNS integer LANGUAGE sql STABLE AS $$
  SELECT coalesce(p_n, (SELECT max(e.n) FROM release_events e WHERE e.firm_id = current_setting('app.firm_id', true) AND e.kind = 'canary' AND e.release_no = p_no AND e.at <= p_at))
$$;
-- Whether that trial ended because another release, the one in use, was taken back. Only one release is tried at a time, so the
-- line after the start is the end.
CREATE FUNCTION release_trial_cancelled(p_no integer, p_start integer) RETURNS boolean LANGUAGE sql STABLE AS $$
  SELECT EXISTS (SELECT 1 FROM release_events e WHERE e.firm_id = current_setting('app.firm_id', true) AND e.n = p_start + 1 AND e.kind = 'rollback' AND e.release_no <> p_no)
$$;
-- What a job gets now. It keeps its release to the end, unless that release was rolled back, or the job was in a trial that was
-- cancelled. One statement, so what it reads is all from one moment.
CREATE FUNCTION release_job_has(p_job text) RETURNS integer LANGUAGE sql STABLE AS $$
  SELECT CASE WHEN release_rolled_back(j.release_no) OR (j.release_no = j.trial_no AND release_trial_cancelled(j.release_no, release_trial_start(j.trial_no, j.trial_n, j.at))) THEN r.active_no ELSE j.release_no END
  FROM release_jobs j CROSS JOIN release_now() r WHERE j.firm_id = current_setting('app.firm_id', true) AND j.client_id = current_setting('app.client_id', true) AND j.job_id = p_job
$$;
CREATE OR REPLACE FUNCTION release_of_job(p_job text, p_shared text) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE f text := current_setting('app.firm_id', true); c text := current_setting('app.client_id', true); r record; got integer; share integer;
BEGIN
  -- The job's ID holds its own firm and client (src/month/ids.ts), so a job of anyone else's is refused here.
  IF coalesce(c, '') = '' OR p_job !~ ('^close:' || f || ':' || c || ':\d{4}-\d{2}$') THEN RAISE EXCEPTION 'RELEASE_NOT_THIS_JOB: the job is not this client''s' USING ERRCODE = 'insufficient_privilege'; END IF;
  got := release_job_has(p_job);
  IF got IS NULL THEN
    -- The first time only: it waits its turn, so no release is taken back or tried between what is read here and what is written.
    PERFORM release_turn();
    SELECT * INTO r FROM release_now();
    share := (learning_setting()).canary_percent;
    got := CASE WHEN r.canary_no IS NOT NULL AND release_bucket(f, r.canary_no, p_job) < share * 100 THEN r.canary_no ELSE r.active_no END;
    -- While a release is tried, the last line is the one that started its trial.
    INSERT INTO release_jobs (firm_id, client_id, job_id, release_no, trial_no, trial_n, shared_id) VALUES (f, c, p_job, got, r.canary_no, CASE WHEN r.canary_no IS NOT NULL THEN r.n END, release_shared(p_shared)) ON CONFLICT DO NOTHING;
    got := release_job_has(p_job);
  END IF;
  RETURN got;
END $$;

-- ----- a critical error in a month -----
-- In a month that fell back to another release, nothing says which of the two the wrong suggestion came from. Then the error is kept
-- and no release is taken back for it: the person says which one (the page has a button for that).
CREATE OR REPLACE FUNCTION release_report_critical(p_yes uuid, p_job text) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE f text := release_turn(); c text := current_setting('app.client_id', true); who text := lesson_signoff_use(p_yes, 'critical', c, p_job); no integer; has integer; first boolean;
BEGIN
  IF NOT release_person(who) OR NOT EXISTS (SELECT 1 FROM door_assignments a WHERE a.firm_id = f AND a.client_id = c AND a.user_id = who) THEN
    RAISE EXCEPTION 'RELEASE_NOT_ALLOWED: only a reviewer who works on this client reports an error in its month' USING ERRCODE = 'insufficient_privilege';
  END IF;
  SELECT j.release_no INTO no FROM release_jobs j WHERE j.firm_id = f AND j.client_id = c AND j.job_id = p_job;
  IF no IS NULL THEN RETURN 'unknown job'; END IF;
  INSERT INTO release_critical (firm_id, client_id, job_id, reported_by) VALUES (f, c, p_job, who) ON CONFLICT DO NOTHING;
  first := FOUND;
  -- The same press twice: the first one took it back.
  IF NOT first AND EXISTS (SELECT 1 FROM release_events e WHERE e.firm_id = f AND e.kind = 'rollback' AND e.release_no = no AND e.why = 'critical') THEN RETURN 'already'; END IF;
  has := release_job_has(p_job);
  IF has <> no AND has <> 0 THEN RETURN 'more than one'; END IF;
  RETURN CASE WHEN no = 0 THEN 'recorded' ELSE release_back(who, no, 'critical') END;
END $$;

-- ----- the comparison -----
-- Both sides of one trial, the newest of that release: every job that ended, whatever its end. A job that failed counts, and counts as not accepted.
CREATE OR REPLACE FUNCTION release_measure(p_no integer) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
  WITH ended AS (
    SELECT j.client_id, j.job_id, j.release_no = p_no AS trial, e.cost, o.review_minutes AS minutes,
      EXISTS (SELECT 1 FROM release_critical k WHERE k.firm_id = j.firm_id AND k.client_id = j.client_id AND k.job_id = j.job_id) AS critical,
      e.outcome <> 'finished' OR coalesce(o.outcome = 'corrected', false)
        -- The reviewer put a line somewhere else than a lesson of this job's release said.
        OR EXISTS (SELECT 1 FROM release_lessons l JOIN memory m ON m.firm_id = l.firm_id AND m.client_id = l.client_id AND m.memory_id = l.memory_id AND m.version = l.memory_version
          JOIN experience_items i ON i.firm_id = l.firm_id AND i.client_id = l.client_id AND i.job_id = j.job_id
          WHERE l.firm_id = j.firm_id AND l.client_id = j.client_id AND l.release_no = j.release_no AND i.source = 'reviewer' AND lesson_matches(i.words, m.match_words)
            AND ((i.kind = 'answer' AND i.to_account IS DISTINCT FROM m.to_account) OR (i.kind = 'refused' AND i.to_account = m.to_account))) AS corrected
    FROM release_jobs j JOIN experience e ON e.firm_id = j.firm_id AND e.client_id = j.client_id AND e.job_id = j.job_id
    LEFT JOIN LATERAL (SELECT u.outcome, u.review_minutes FROM usage_outcomes u WHERE u.firm_id = j.firm_id AND u.client_id = j.client_id AND u.correlation_id = e.correlation_id ORDER BY u.decided_at DESC, u.written_at DESC LIMIT 1) o ON true
    WHERE j.firm_id = current_setting('app.firm_id', true) AND j.trial_no = p_no
      -- An earlier trial of the same release ran beside another release in use.
      AND release_trial_start(p_no, j.trial_n, j.at) = (SELECT max(t.n) FROM release_events t WHERE t.firm_id = j.firm_id AND t.kind = 'canary' AND t.release_no = p_no)
  ), side AS (
    SELECT s.trial, count(e.job_id) AS jobs, count(*) FILTER (WHERE e.corrected) AS corrected, count(*) FILTER (WHERE e.critical) AS critical,
      count(e.minutes) AS with_minutes, round(avg(e.minutes), 2) AS minutes, round(avg(e.cost), 6) AS cost
    FROM (VALUES (true), (false)) s(trial) LEFT JOIN ended e ON e.trial = s.trial GROUP BY s.trial
  )
  SELECT jsonb_object_agg(CASE WHEN trial THEN 'canary' ELSE 'current' END, jsonb_build_object('jobs', jobs, 'corrected', corrected, 'critical', critical, 'withMinutes', with_minutes, 'minutes', minutes, 'cost', cost)) FROM side
$$;
-- waiting: too few jobs on a side, or too few whose review minutes are known. worse: on any one measure, by more than the founder
-- allows. ok: neither. What was never measured is not "no worse", so it waits; what is worse without it still goes back.
CREATE OR REPLACE FUNCTION release_verdict(p_measures jsonb) RETURNS text LANGUAGE plpgsql STABLE AS $$
DECLARE s learning_settings := learning_setting(); a jsonb := p_measures -> 'canary'; b jsonb := p_measures -> 'current'; ja numeric := (a ->> 'jobs')::numeric; jb numeric := (b ->> 'jobs')::numeric; timed boolean;
BEGIN
  IF (a ->> 'critical')::integer > 0 THEN RETURN 'worse'; END IF;
  IF s IS NULL OR ja < s.min_jobs OR jb < s.min_jobs THEN RETURN 'waiting'; END IF;
  IF 100 * (a ->> 'corrected')::numeric / ja > 100 * (b ->> 'corrected')::numeric / jb + s.corrected_points THEN RETURN 'worse'; END IF;
  timed := least((a ->> 'withMinutes')::integer, (b ->> 'withMinutes')::integer) >= s.min_jobs;
  IF timed AND (a ->> 'minutes')::numeric > (b ->> 'minutes')::numeric * (1 + s.minutes_percent / 100) THEN RETURN 'worse'; END IF;
  IF (a ->> 'cost')::numeric > (b ->> 'cost')::numeric * (1 + s.cost_percent / 100) THEN RETURN 'worse'; END IF;
  RETURN CASE WHEN timed THEN 'ok' ELSE 'waiting' END;
END $$;

-- ----- the learning budget -----
CREATE POLICY keeper_one_firm ON lesson_asks FOR SELECT TO release_keeper USING (firm_id = current_setting('app.firm_id', true) AND NOT firm_leaving(firm_id));
GRANT SELECT ON lesson_asks TO release_keeper;
-- 'yes', or the stop rule that holds. A firm's dream of one week is one run, however many clients it has.
CREATE OR REPLACE FUNCTION learning_may_dream() RETURNS text LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE s learning_settings := learning_setting(); f text := current_setting('app.firm_id', true); runs integer; passed boolean;
BEGIN
  IF s IS NULL THEN RETURN 'no settings'; END IF;
  IF learning_spent(to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM')) >= s.month_budget_micros THEN RETURN 'budget spent'; END IF;
  -- Counted from the founder's last settings: setting them again is how dreaming starts again.
  SELECT count(*), bool_or(x.ok) INTO runs, passed FROM (
    SELECT d.dream_id, bool_or(d.ok) AS ok FROM (
      SELECT d.dream_id, d.client_id, d.at, EXISTS (SELECT 1 FROM lesson_candidates k JOIN lesson_gate_reports g USING (firm_id, client_id, candidate_id)
        WHERE k.firm_id = d.firm_id AND k.client_id = d.client_id AND k.dream_id = d.dream_id AND g.result = 'passed') AS ok
      FROM dreams d WHERE d.firm_id = f AND d.model IS NOT NULL
      UNION ALL
      -- A model was about to be asked and no answer was kept (src/learning/ask-once.ts), so it may have been paid for nothing. Not
      -- where the budget let nothing through: a call takes its most from it right after the claim.
      SELECT substr(q.ask_key, 7), q.client_id, q.at, false FROM lesson_asks q WHERE q.firm_id = f AND starts_with(q.ask_key, 'dream:')
        AND NOT EXISTS (SELECT 1 FROM dreams d WHERE d.firm_id = f AND d.client_id = q.client_id AND d.dream_id = substr(q.ask_key, 7))
        AND EXISTS (SELECT 1 FROM learning_spend r WHERE r.firm_id = f AND r.kind = 'reserved' AND r.at BETWEEN q.at AND q.at + interval '5 minutes')
    ) d WHERE d.at > s.at GROUP BY d.dream_id ORDER BY max(d.at) DESC LIMIT s.failed_dreams) x;
  IF runs >= s.failed_dreams AND NOT passed THEN RETURN 'nothing passing'; END IF;
  RETURN 'yes';
END $$;

REVOKE ALL ON FUNCTION release_turn_first() FROM PUBLIC;
REVOKE ALL ON FUNCTION release_trial_start(integer, integer, timestamptz) FROM PUBLIC;
ALTER FUNCTION release_trial_start(integer, integer, timestamptz) OWNER TO release_keeper;
REVOKE ALL ON FUNCTION release_trial_cancelled(integer, integer) FROM PUBLIC;
ALTER FUNCTION release_trial_cancelled(integer, integer) OWNER TO release_keeper;
REVOKE ALL ON FUNCTION release_job_has(text) FROM PUBLIC;
ALTER FUNCTION release_job_has(text) OWNER TO release_keeper;
REVOKE CREATE ON SCHEMA public FROM release_keeper;
-- The last statement is the part's marker (src/db/dev-setup.ts).
GRANT EXECUTE ON FUNCTION release_job_has(text) TO release_keeper;

-- Assumed by Claude:
-- - A failed check on the same cases is final for that release: the way out is a new release or a new test case, not another try.
-- - The founder's smallest number of jobs also counts the jobs whose review minutes are known, on each side.
-- - A call takes its most from the budget within five minutes of its claim. In between, the code only asks whether the firm may spend.
-- - A month that fell back twice and then has no release is counted as having had one: the release it began with.
