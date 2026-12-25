-- Step 44: what a second AI (Codex) found in releases.sql on 25 December 2026. That part was applied already, so its functions are
-- replaced here and not edited there. Each keeps its name, its owner and who may call it.
--
--   a check that fails counts, also after one that passed on the same cases
--   a trial that ended because the release under it was taken back ends for the jobs that began in it too
--   a release tried a second time is compared on the jobs of that second trial only
--   no verdict of "no worse" while the review minutes of a side are not known
--   a week whose paid dream was never saved counts as a week with nothing passing
--
-- Run after src/learning/release-why.sql (src/db/dev-setup.ts PARTS). The Worker of before this part runs on it too.

GRANT CREATE ON SCHEMA public TO release_keeper;

-- ----- a release's check -----
-- One pass and one failure can now stand side by side for the same cases. Before, the first answer was the only one kept, so a
-- privacy filter that began to let details through could not stop a release that had passed the day before.
ALTER TABLE release_checks DROP CONSTRAINT release_checks_pkey;
ALTER TABLE release_checks ADD PRIMARY KEY (firm_id, client_id, release_no, set_version, cases, passed);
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
-- Whether the trial of this release that was running at this moment ended because another release, the one in use, was taken back.
-- Only one release is tried at a time, so the event after the start is the end.
CREATE FUNCTION release_trial_cancelled(p_no integer, p_at timestamptz) RETURNS boolean LANGUAGE sql STABLE AS $$
  SELECT EXISTS (
    SELECT 1 FROM (SELECT max(e.n) AS n FROM release_events e WHERE e.firm_id = current_setting('app.firm_id', true) AND e.kind = 'canary' AND e.release_no = p_no AND e.at <= p_at) start
    JOIN release_events ended ON ended.firm_id = current_setting('app.firm_id', true) AND ended.n = start.n + 1 AND ended.kind = 'rollback' AND ended.release_no <> p_no)
$$;
CREATE OR REPLACE FUNCTION release_of_job(p_job text, p_shared text) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE f text := current_setting('app.firm_id', true); c text := current_setting('app.client_id', true); r record; got integer; tried integer; began timestamptz; share integer;
BEGIN
  -- The job's ID holds its own firm and client (src/month/ids.ts), so a job of anyone else's is refused here.
  IF coalesce(c, '') = '' OR p_job !~ ('^close:' || f || ':' || c || ':\d{4}-\d{2}$') THEN RAISE EXCEPTION 'RELEASE_NOT_THIS_JOB: the job is not this client''s' USING ERRCODE = 'insufficient_privilege'; END IF;
  SELECT * INTO r FROM release_now();
  SELECT j.release_no, j.trial_no, j.at INTO got, tried, began FROM release_jobs j WHERE j.firm_id = f AND j.client_id = c AND j.job_id = p_job;
  IF got IS NULL THEN
    share := (learning_setting()).canary_percent;
    got := CASE WHEN r.canary_no IS NOT NULL AND release_bucket(f, r.canary_no, p_job) < share * 100 THEN r.canary_no ELSE r.active_no END;
    INSERT INTO release_jobs (firm_id, client_id, job_id, release_no, trial_no, shared_id) VALUES (f, c, p_job, got, r.canary_no, release_shared(p_shared)) ON CONFLICT DO NOTHING;
    SELECT j.release_no, j.trial_no, j.at INTO got, tried, began FROM release_jobs j WHERE j.firm_id = f AND j.client_id = c AND j.job_id = p_job;
  END IF;
  -- A job keeps its release to the end, unless that release was rolled back, or the job was in a trial that was cancelled.
  RETURN CASE WHEN release_rolled_back(got) OR (got = tried AND release_trial_cancelled(got, began)) THEN r.active_no ELSE got END;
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
      AND j.at >= (SELECT max(t.at) FROM release_events t WHERE t.firm_id = j.firm_id AND t.kind = 'canary' AND t.release_no = p_no)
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
      SELECT d.dream_id, d.at, EXISTS (SELECT 1 FROM lesson_candidates k JOIN lesson_gate_reports g USING (firm_id, client_id, candidate_id)
        WHERE k.firm_id = d.firm_id AND k.client_id = d.client_id AND k.dream_id = d.dream_id AND g.result = 'passed') AS ok
      FROM dreams d WHERE d.firm_id = f AND d.model IS NOT NULL
      UNION ALL
      -- A model was about to be asked and no answer was kept (src/learning/ask-once.ts), so it may have been paid for nothing.
      SELECT substr(q.ask_key, 7), q.at, false FROM lesson_asks q WHERE q.firm_id = f AND starts_with(q.ask_key, 'dream:')
        AND NOT EXISTS (SELECT 1 FROM dreams d WHERE d.firm_id = f AND d.client_id = q.client_id AND d.dream_id = substr(q.ask_key, 7))
    ) d WHERE d.at > s.at GROUP BY d.dream_id ORDER BY max(d.at) DESC LIMIT s.failed_dreams) x;
  IF runs >= s.failed_dreams AND NOT passed THEN RETURN 'nothing passing'; END IF;
  RETURN 'yes';
END $$;

REVOKE ALL ON FUNCTION release_trial_cancelled(integer, timestamptz) FROM PUBLIC;
ALTER FUNCTION release_trial_cancelled(integer, timestamptz) OWNER TO release_keeper;
REVOKE CREATE ON SCHEMA public FROM release_keeper;
-- The last statement is the part's marker (src/db/dev-setup.ts).
GRANT EXECUTE ON FUNCTION release_trial_cancelled(integer, timestamptz) TO release_keeper;

-- Assumed by Claude:
-- - A failed check on the same cases is final for that release: the way out is a new release or a new test case, not another try.
-- - The founder's smallest number of jobs also counts the jobs whose review minutes are known, on each side.
-- - A dream stopped by the firm's budget after its claim was saved also counts as a week with nothing passing.
