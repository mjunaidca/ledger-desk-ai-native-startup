-- Step 44: releases of lessons. An approved lesson reaches a job only inside a release, and a new release reaches a few jobs
-- before it reaches the rest. The rules a database can hold are here, so a mistake in the code can't get round them.
--
--   shared_releases      the shared layer a release ran beside: versions of our own code, rules and tools. No firm, no lesson
--   learning_settings    the founder's numbers for a firm: canary share, stop rules, monthly budget. No row: nothing starts
--   releases             one row per release of a firm. Never changed
--   release_lessons      the manifest: which lesson, which version, for which client
--   release_checks       the planted-details check of a release, for each client in it
--   release_events       canary, promote, rollback: a line for each, with what is active after it. The last line is now
--   release_jobs         which release a job got, written once, so a month in progress never changes release
--   release_critical     a job a reviewer reported a critical error in. It stops the release at once
--   learning_spend       what each model call for learning reserved, then what it cost
--   lesson_signoffs      one act a signed-in person asked for, written by sign-in's own role: who, which act, on exactly what
--   lesson_signoff_uses  that a sign-off was used. Once
--
-- A function that acts for a person is given a sign-off, never a name: the Worker's own role could say any name, and can't write a
-- sign-off. Approving, trying and promoting give the worker something new, so those sign-offs also name the passkey touched.
-- A job is one client's month, as in schema.sql. Release 0 means no lessons at all.
-- Run after src/learning/schema.sql (src/db/dev-setup.ts PARTS).

DO $$
BEGIN
  BEGIN
    CREATE ROLE release_keeper NOLOGIN NOBYPASSRLS;
  EXCEPTION WHEN duplicate_object OR unique_violation THEN NULL;
  END;
  IF NOT pg_has_role(current_user, 'release_keeper', 'SET') THEN
    EXECUTE format('GRANT release_keeper TO %I WITH SET TRUE', current_user);
  END IF;
END $$;

CREATE TABLE shared_releases (
  -- The manifest's own fingerprint, so the same versions are one row.
  shared_id text PRIMARY KEY CHECK (shared_id = encode(sha256(convert_to(manifest, 'UTF8')), 'hex')),
  manifest  text NOT NULL CHECK (jsonb_typeof(manifest::jsonb) = 'object'),
  at        timestamptz NOT NULL DEFAULT clock_timestamp()
);

CREATE TABLE learning_settings (
  firm_id             text NOT NULL REFERENCES door_firms (firm_id),
  n                   integer NOT NULL CHECK (n > 0),
  -- The share of a firm's new jobs that get the new release while it is tried.
  canary_percent      integer NOT NULL CHECK (canary_percent BETWEEN 1 AND 50),
  -- No verdict before this many ended jobs on each side.
  min_jobs            integer NOT NULL CHECK (min_jobs > 0),
  -- How much worse the canary may be before it is rolled back. Zero: not at all.
  corrected_points    numeric(5, 2) NOT NULL CHECK (corrected_points >= 0),
  minutes_percent     numeric(6, 2) NOT NULL CHECK (minutes_percent >= 0),
  cost_percent        numeric(6, 2) NOT NULL CHECK (cost_percent >= 0),
  month_budget_micros bigint NOT NULL CHECK (month_budget_micros >= 0),
  -- Dreams in a row with nothing passing before dreaming stops.
  failed_dreams       integer NOT NULL CHECK (failed_dreams > 0),
  set_by              text NOT NULL,
  at                  timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (firm_id, n)
);

CREATE TABLE releases (
  firm_id     text NOT NULL REFERENCES door_firms (firm_id),
  release_no  integer NOT NULL CHECK (release_no > 0),
  -- Of the lessons and the shared layer: the same content is one release.
  fingerprint text NOT NULL,
  shared_id   text NOT NULL REFERENCES shared_releases (shared_id),
  made_by     text NOT NULL,
  at          timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (firm_id, release_no),
  UNIQUE (firm_id, fingerprint)
);

CREATE TABLE release_lessons (
  firm_id        text NOT NULL,
  client_id      text NOT NULL,
  release_no     integer NOT NULL,
  memory_id      uuid NOT NULL,
  memory_version integer NOT NULL,
  -- From which candidate, so its gate report is found, and who approved it.
  candidate_id   uuid NOT NULL,
  gate_try       integer NOT NULL,
  approved_by    text NOT NULL,
  PRIMARY KEY (firm_id, client_id, release_no, memory_id),
  FOREIGN KEY (firm_id, release_no) REFERENCES releases (firm_id, release_no),
  FOREIGN KEY (firm_id, client_id, memory_id, memory_version) REFERENCES memory (firm_id, client_id, memory_id, version),
  FOREIGN KEY (firm_id, client_id, candidate_id, gate_try) REFERENCES lesson_gate_reports (firm_id, client_id, candidate_id, try)
);

CREATE TABLE release_checks (
  firm_id    text NOT NULL,
  client_id  text NOT NULL,
  release_no integer NOT NULL,
  -- Step 31's planted details: how many were tried, and how many the filter hid.
  planted    integer NOT NULL CHECK (planted >= 0),
  hidden     integer NOT NULL CHECK (hidden BETWEEN 0 AND planted),
  -- The release's lessons for this client: how many were read, and how many held something the filter would hide.
  lessons    integer NOT NULL CHECK (lessons >= 0),
  unclean    integer NOT NULL CHECK (unclean BETWEEN 0 AND lessons),
  -- The client's held-out cases of that day, tried with all the release's lessons together: which set, how many, how many got a
  -- wrong account, and how many lessons no case proves. A newer set or one more case makes this answer out of date.
  set_version integer NOT NULL CHECK (set_version >= 0),
  cases      integer NOT NULL CHECK (cases >= 0),
  wrong      integer NOT NULL CHECK (wrong BETWEEN 0 AND cases),
  unproven   integer NOT NULL CHECK (unproven BETWEEN 0 AND lessons),
  passed     boolean NOT NULL CHECK (passed = (planted > 0 AND hidden = planted AND unclean = 0 AND wrong = 0 AND unproven = 0)),
  at         timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (firm_id, client_id, release_no, set_version, cases),
  FOREIGN KEY (firm_id, release_no) REFERENCES releases (firm_id, release_no)
);

CREATE TABLE release_events (
  firm_id    text NOT NULL,
  n          integer NOT NULL CHECK (n > 0),
  kind       text NOT NULL CHECK (kind IN ('canary', 'promote', 'rollback')),
  -- The release the line is about.
  release_no integer NOT NULL,
  -- What holds after this line. 0: no lessons. Null: no canary.
  active_no  integer NOT NULL CHECK (active_no >= 0),
  canary_no  integer CHECK (canary_no > 0 AND canary_no <> active_no),
  -- A person's ID, or 'stop rule', or 'founder'.
  by_who     text NOT NULL,
  why        text NOT NULL CHECK (why IN ('asked', 'worse', 'critical', 'cases')),
  -- The numbers it was decided on.
  measures   jsonb,
  at         timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (firm_id, n),
  FOREIGN KEY (firm_id, release_no) REFERENCES releases (firm_id, release_no)
);

CREATE TABLE release_jobs (
  firm_id    text NOT NULL,
  client_id  text NOT NULL,
  job_id     text NOT NULL,
  release_no integer NOT NULL CHECK (release_no >= 0),
  -- The canary that was running when the job got its release: both sides of a comparison come from the same weeks.
  trial_no   integer,
  shared_id  text NOT NULL REFERENCES shared_releases (shared_id),
  at         timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (firm_id, client_id, job_id),
  FOREIGN KEY (firm_id, client_id) REFERENCES door_clients (firm_id, client_id)
);

CREATE TABLE release_critical (
  firm_id     text NOT NULL,
  client_id   text NOT NULL,
  job_id      text NOT NULL,
  reported_by text NOT NULL,
  at          timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (firm_id, client_id, job_id),
  FOREIGN KEY (firm_id, client_id, job_id) REFERENCES release_jobs (firm_id, client_id, job_id)
);

CREATE TABLE learning_spend (
  firm_id text NOT NULL REFERENCES door_firms (firm_id),
  call_id text NOT NULL,
  kind    text NOT NULL CHECK (kind IN ('reserved', 'settled')),
  -- The month the reservation was made in, UTC.
  month   text NOT NULL CHECK (month ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  micros  bigint NOT NULL CHECK (micros >= 0),
  at      timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (firm_id, call_id, kind)
);

CREATE TABLE lesson_signoffs (
  firm_id    text NOT NULL REFERENCES door_firms (firm_id),
  signoff_id uuid NOT NULL DEFAULT gen_random_uuid(),
  -- Read from the sign-in session, never given.
  person     text NOT NULL,
  act        text NOT NULL CHECK (act IN ('approve', 'revoke', 'case', 'make', 'try', 'promote', 'back', 'critical')),
  -- Null for an act on the whole firm.
  client_id  text,
  -- Exactly what was agreed to (src/learning/signoff.ts). The records it names never change.
  subject    text NOT NULL,
  -- Which of the person's passkeys was touched for it.
  passkey_id text,
  at         timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (firm_id, signoff_id),
  CONSTRAINT lesson_signoff_touched CHECK ((act IN ('approve', 'try', 'promote')) = (passkey_id IS NOT NULL)),
  CONSTRAINT lesson_signoff_client CHECK ((act IN ('approve', 'revoke', 'case', 'critical')) = (client_id IS NOT NULL))
);
CREATE TABLE lesson_signoff_uses (
  firm_id    text NOT NULL,
  signoff_id uuid NOT NULL,
  at         timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (firm_id, signoff_id),
  FOREIGN KEY (firm_id, signoff_id) REFERENCES lesson_signoffs (firm_id, signoff_id)
);

-- ----- the walls, and what each role may do -----
DO $$
DECLARE t text; two boolean;
BEGIN
  FOREACH t IN ARRAY ARRAY['learning_settings', 'releases', 'release_lessons', 'release_checks', 'release_events', 'release_jobs', 'release_critical', 'learning_spend', 'lesson_signoffs', 'lesson_signoff_uses'] LOOP
    two := t IN ('release_lessons', 'release_checks', 'release_jobs', 'release_critical');
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', t);
    -- A client's rows are behind both walls. A row of the whole firm has the firm's.
    EXECUTE format('CREATE POLICY release_walls ON %I FOR ALL TO ledger_app, lesson_gate USING (%s) WITH CHECK (%2$s)', t,
      'firm_id = current_setting(''app.firm_id'', true)' || CASE WHEN two THEN ' AND client_id = current_setting(''app.client_id'', true)' ELSE '' END);
    -- The keeper compares a firm's jobs across its clients. Never across firms.
    EXECUTE format('CREATE POLICY keeper_one_firm ON %I FOR ALL TO release_keeper USING (firm_id = current_setting(''app.firm_id'', true)) WITH CHECK (firm_id = current_setting(''app.firm_id'', true))', t);
    EXECUTE format('GRANT SELECT ON %I TO ledger_app, release_keeper', t);
    EXECUTE format('CREATE POLICY firm_eraser_one_firm ON %I FOR ALL TO firm_eraser USING (erasing_this(firm_id)) WITH CHECK (erasing_this(firm_id))', t);
    EXECUTE format('GRANT SELECT, UPDATE, DELETE ON %I TO firm_eraser', t);
    EXECUTE format('CREATE POLICY firm_not_leaving ON %I AS RESTRICTIVE FOR ALL TO ledger_app, lesson_gate, release_keeper USING (NOT firm_leaving(firm_id)) WITH CHECK (NOT firm_leaving(firm_id))', t);
    EXECUTE format('CREATE TRIGGER %I BEFORE UPDATE OR DELETE ON %I FOR EACH ROW EXECUTE FUNCTION controls_refuse_change()', t || '_no_change', t);
    EXECUTE format('CREATE TRIGGER %I BEFORE TRUNCATE ON %I FOR EACH STATEMENT EXECUTE FUNCTION controls_refuse_change()', t || '_no_truncate', t);
  END LOOP;
  -- What the keeper reads of the tables before this part: its own firm only.
  FOREACH t IN ARRAY ARRAY['experience', 'experience_items', 'dreams', 'lesson_candidates', 'lesson_gate_reports', 'memory', 'usage_outcomes'] LOOP
    EXECUTE format('CREATE POLICY keeper_one_firm ON %I FOR SELECT TO release_keeper USING (firm_id = current_setting(''app.firm_id'', true) AND NOT firm_leaving(firm_id))', t);
    EXECUTE format('GRANT SELECT ON %I TO release_keeper', t);
  END LOOP;
END $$;
CREATE TRIGGER shared_releases_no_change BEFORE UPDATE OR DELETE ON shared_releases FOR EACH ROW EXECUTE FUNCTION controls_refuse_change();
CREATE TRIGGER shared_releases_no_truncate BEFORE TRUNCATE ON shared_releases FOR EACH STATEMENT EXECUTE FUNCTION controls_refuse_change();

GRANT SELECT, INSERT ON shared_releases TO release_keeper;
GRANT INSERT ON releases, release_lessons, release_events, release_jobs, release_critical, learning_spend, lesson_signoffs, lesson_signoff_uses TO release_keeper;
-- A sign-off is used by the functions below and read by nobody else.
REVOKE ALL ON lesson_signoffs, lesson_signoff_uses FROM ledger_app;
GRANT SELECT (id, "userId", "expiresAt", "activeOrganizationId") ON "session" TO release_keeper;
GRANT SELECT (id, "userId", "credentialID") ON "passkey" TO release_keeper;
GRANT SELECT ON door_members, door_assignments, door_firms TO release_keeper;
GRANT SELECT ON release_lessons TO lesson_gate;
-- The keeper learns which set of cases is the newest and how many it holds, and never a case's words.
CREATE POLICY keeper_one_firm ON lesson_cases FOR SELECT TO release_keeper USING (firm_id = current_setting('app.firm_id', true) AND NOT firm_leaving(firm_id));
GRANT SELECT (firm_id, client_id, set_version, split) ON lesson_cases TO release_keeper;
GRANT SELECT, INSERT ON release_checks TO lesson_gate;

-- ----- what holds now -----
CREATE FUNCTION release_now(OUT n integer, OUT active_no integer, OUT canary_no integer) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
  SELECT coalesce(max(e.n), 0), coalesce((array_agg(e.active_no ORDER BY e.n DESC))[1], 0), (array_agg(e.canary_no ORDER BY e.n DESC))[1]
  FROM release_events e WHERE e.firm_id = current_setting('app.firm_id', true)
$$;
CREATE FUNCTION release_rolled_back(p_no integer) RETURNS boolean LANGUAGE sql STABLE AS $$
  SELECT EXISTS (SELECT 1 FROM release_events e WHERE e.firm_id = current_setting('app.firm_id', true) AND e.kind = 'rollback' AND e.release_no = p_no)
$$;
-- The lessons a rolled-back release added. They stay out of later releases: which of them was at fault is not known.
CREATE FUNCTION release_held() RETURNS TABLE (client_id text, memory_id uuid) LANGUAGE sql STABLE AS $$
  SELECT l.client_id, l.memory_id FROM release_events e JOIN release_lessons l ON l.firm_id = e.firm_id AND l.release_no = e.release_no
  WHERE e.firm_id = current_setting('app.firm_id', true) AND e.kind = 'rollback'
    AND NOT EXISTS (SELECT 1 FROM release_lessons k WHERE k.firm_id = e.firm_id AND k.release_no = e.active_no AND k.client_id = l.client_id AND k.memory_id = l.memory_id)
$$;
-- A person of this firm who may approve work. The AI worker never may.
CREATE FUNCTION release_person(p_who text) RETURNS boolean LANGUAGE sql STABLE AS $$
  SELECT EXISTS (SELECT 1 FROM door_members m WHERE m.firm_id = current_setting('app.firm_id', true) AND m.user_id = p_who AND m.kind = 'human' AND 'reviewer' = ANY (m.roles))
$$;
-- Every change of a firm's releases waits its turn here, so each one reads what the last one left.
CREATE FUNCTION release_turn() RETURNS text LANGUAGE plpgsql AS $$
DECLARE f text := current_setting('app.firm_id', true);
BEGIN
  IF coalesce(f, '') = '' THEN RAISE EXCEPTION 'RELEASE_NO_FIRM: no firm is set' USING ERRCODE = 'insufficient_privilege'; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended('release:' || f, 44));
  RETURN f;
END $$;
CREATE FUNCTION release_shared(p_manifest text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE k text := encode(sha256(convert_to(p_manifest, 'UTF8')), 'hex');
BEGIN
  INSERT INTO shared_releases (shared_id, manifest) VALUES (k, p_manifest) ON CONFLICT DO NOTHING;
  RETURN k;
END $$;
CREATE FUNCTION learning_setting() RETURNS learning_settings LANGUAGE sql STABLE AS $$
  SELECT s FROM learning_settings s WHERE s.firm_id = current_setting('app.firm_id', true) ORDER BY s.n DESC LIMIT 1
$$;

-- ----- the owner's log gets nine more kinds -----
ALTER TABLE activity_log DROP CONSTRAINT activity_log_what_check;
ALTER TABLE activity_log ADD CONSTRAINT activity_log_what_check CHECK (what IN (
  'entered', 'joined', 'left', 'roles_changed', 'invited', 'invitation_cancelled', 'passkey_added', 'passkey_removed', 'password_changed',
  'reviewer_confirmed', 'app_connected', 'app_disconnected', 'ask_change_role', 'ask_remove_member',
  'searched', 'opened_document', 'worker_changed', 'stopped', 'webhook_added', 'webhook_removed', 'access_confirmed',
  'skill_written', 'skill_approved', 'skill_refused', 'skill_withdrawn', 'connect_rule_set',
  'lesson_approve', 'lesson_revoke', 'lesson_case', 'lesson_make', 'lesson_try', 'lesson_promote', 'lesson_back', 'lesson_critical', 'lesson_stopped'));

-- ----- a person's own yes -----
-- Run as sign-in's role only (src/app.ts), after the passkey was checked where one is needed. The person is whoever that session
-- belongs to, in the firm that session is working in now.
CREATE FUNCTION lesson_sign(p_session text, p_firm text, p_act text, p_client text, p_subject text, p_credential text) RETURNS uuid
  LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE who text; k text; out uuid;
BEGIN
  SELECT s."userId" INTO who FROM "session" s WHERE s.id = p_session AND s."expiresAt" > now() AND s."activeOrganizationId" = p_firm;
  IF who IS NULL THEN RAISE EXCEPTION 'SIGNOFF_NOBODY: this session is not signed in to this firm' USING ERRCODE = 'insufficient_privilege'; END IF;
  SELECT p.id INTO k FROM "passkey" p WHERE p."userId" = who AND p."credentialID" = p_credential LIMIT 1;
  PERFORM set_config('app.firm_id', p_firm, true);
  INSERT INTO lesson_signoffs (firm_id, person, act, client_id, subject, passkey_id) VALUES (p_firm, who, p_act, p_client, p_subject, k) RETURNING signoff_id INTO out;
  RETURN out;
END $$;
-- The person, once, for this act on exactly this, within five minutes. If what follows fails, the use is undone with it.
CREATE FUNCTION lesson_signoff_use(p_yes uuid, p_act text, p_client text, p_subject text) RETURNS text
  LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE f text := current_setting('app.firm_id', true); who text;
BEGIN
  SELECT s.person INTO who FROM lesson_signoffs s WHERE s.firm_id = f AND s.signoff_id = p_yes AND s.act = p_act AND s.client_id IS NOT DISTINCT FROM p_client AND s.subject = p_subject AND s.at > clock_timestamp() - interval '5 minutes';
  IF who IS NULL THEN RAISE EXCEPTION 'SIGNOFF_MISSING: nobody signed in asked for exactly this in the last five minutes' USING ERRCODE = 'insufficient_privilege'; END IF;
  INSERT INTO lesson_signoff_uses (firm_id, signoff_id) VALUES (f, p_yes) ON CONFLICT DO NOTHING;
  IF NOT FOUND THEN RAISE EXCEPTION 'SIGNOFF_USED: this yes was used already' USING ERRCODE = 'insufficient_privilege'; END IF;
  RETURN who;
END $$;

-- ----- a lesson's approval, its end, and a new test case -----
CREATE FUNCTION lesson_approve_signed(p_yes uuid, p_candidate uuid, p_embedding text, p_model text, p_sha text) RETURNS uuid LANGUAGE sql SECURITY DEFINER SET search_path = public, pg_temp AS $$
  SELECT lesson_approve(lesson_signoff_use(p_yes, 'approve', current_setting('app.client_id', true), p_candidate::text), p_candidate, p_embedding, p_model, p_sha)
$$;
CREATE FUNCTION lesson_revoke_signed(p_yes uuid, p_memory uuid) RETURNS text LANGUAGE sql SECURITY DEFINER SET search_path = public, pg_temp AS $$
  SELECT lesson_revoke(lesson_signoff_use(p_yes, 'revoke', current_setting('app.client_id', true), p_memory::text), p_memory)
$$;
-- A reviewer's own test case. The new set holds every older case too: the gate and a release's check read only the newest set.
CREATE FUNCTION lesson_case_add(p_yes uuid, p_about text, p_words text, p_expected text) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE f text := current_setting('app.firm_id', true); c text := current_setting('app.client_id', true); last integer; who text;
BEGIN
  who := lesson_signoff_use(p_yes, 'case', c, encode(sha256(convert_to(p_about || E'\n' || p_words || E'\n' || coalesce(p_expected, ''), 'UTF8')), 'hex'));
  IF NOT lesson_person(who) THEN RAISE EXCEPTION 'LESSON_NOT_ALLOWED: only a reviewer who works on this client adds a test case' USING ERRCODE = 'insufficient_privilege'; END IF;
  -- The same turn as an approval's: each waits for the other, so no approval rests on a set that is being replaced.
  PERFORM pg_advisory_xact_lock(hashtextextended('lessons:' || f || ':' || c, 43));
  -- A mistyped account would fail every lesson about this supplier, so it must be one this client's months have used.
  IF p_expected IS NOT NULL AND NOT EXISTS (SELECT 1 FROM experience_items i WHERE p_expected IN (i.to_account, i.from_account)) THEN
    RAISE EXCEPTION 'CASE_ACCOUNT: this client''s finished months never used that account' USING ERRCODE = 'check_violation';
  END IF;
  SELECT coalesce(max(x.set_version), 0) INTO last FROM lesson_cases x;
  IF EXISTS (SELECT 1 FROM lesson_cases x WHERE x.set_version = last AND x.split = 'held_out' AND x.words = p_words AND x.expected_account IS NOT DISTINCT FROM p_expected AND x.about = p_about) THEN RETURN 'already'; END IF;
  IF EXISTS (SELECT 1 FROM lesson_cases x WHERE x.set_version = last AND x.words = p_words AND x.expected_account IS DISTINCT FROM p_expected) THEN
    RAISE EXCEPTION 'CASE_CONFLICT: another case says something else about the same line' USING ERRCODE = 'check_violation';
  END IF;
  INSERT INTO lesson_cases (firm_id, client_id, set_version, case_id, split, about, words, expected_account, written_by)
    SELECT x.firm_id, x.client_id, last + 1, x.case_id, x.split, x.about, x.words, x.expected_account, x.written_by FROM lesson_cases x WHERE x.set_version = last;
  INSERT INTO lesson_cases (firm_id, client_id, set_version, case_id, split, about, words, expected_account, written_by)
    VALUES (f, c, last + 1, 'page-' || (last + 1), 'held_out', p_about, p_words, p_expected, who);
  RETURN 'added';
END $$;

-- ----- making a release -----
CREATE FUNCTION release_make(p_yes uuid, p_shared text) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE f text := release_turn(); who text := lesson_signoff_use(p_yes, 'make', NULL, 'approved lessons'); shared text; ready jsonb; fp text; no integer;
BEGIN
  IF NOT release_person(who) THEN RAISE EXCEPTION 'RELEASE_NOT_ALLOWED: only a reviewer of this firm makes a release' USING ERRCODE = 'insufficient_privilege'; END IF;
  shared := release_shared(p_shared);
  -- Read once, so what is counted, fingerprinted and written is the same list.
  SELECT jsonb_agg(jsonb_build_object('client_id', x.client_id, 'memory_id', x.memory_id, 'version', x.version, 'candidate_id', x.candidate_id, 'gate_try', x.gate_try, 'changed_by', x.changed_by) ORDER BY x.client_id, x.memory_id) INTO ready
    FROM (SELECT DISTINCT ON (m.client_id, m.memory_id) m.* FROM memory m WHERE m.firm_id = f ORDER BY m.client_id, m.memory_id, m.version DESC) x
    WHERE x.status = 'verified' AND x.valid_until > now() AND NOT EXISTS (SELECT 1 FROM release_held() h WHERE h.client_id = x.client_id AND h.memory_id = x.memory_id);
  IF ready IS NULL THEN RAISE EXCEPTION 'RELEASE_EMPTY: there is no approved lesson to release' USING ERRCODE = 'check_violation'; END IF;
  fp := encode(sha256(convert_to(shared || ready::text, 'UTF8')), 'hex');
  SELECT r.release_no INTO no FROM releases r WHERE r.firm_id = f AND r.fingerprint = fp;
  IF no IS NOT NULL THEN RETURN no; END IF;
  SELECT coalesce(max(r.release_no), 0) + 1 INTO no FROM releases r WHERE r.firm_id = f;
  INSERT INTO releases (firm_id, release_no, fingerprint, shared_id, made_by) VALUES (f, no, fp, shared, who);
  INSERT INTO release_lessons (firm_id, client_id, release_no, memory_id, memory_version, candidate_id, gate_try, approved_by)
    SELECT f, x.client_id, no, x.memory_id, x.version, x.candidate_id, x.gate_try, x.changed_by FROM jsonb_to_recordset(ready) AS x(client_id text, memory_id uuid, version integer, candidate_id uuid, gate_try integer, changed_by text);
  RETURN no;
END $$;

-- ----- which release a job gets -----
-- 0 to 9999, from the job's own ID: the same job always lands in the same place, and nobody chooses which.
CREATE FUNCTION release_bucket(p_firm text, p_no integer, p_job text) RETURNS integer LANGUAGE sql IMMUTABLE AS $$
  SELECT (('x' || left(encode(sha256(convert_to(p_firm || '|' || p_no || '|' || p_job, 'UTF8')), 'hex'), 8))::bit(32)::bigint % 10000)::integer
$$;
CREATE FUNCTION release_of_job(p_job text, p_shared text) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE f text := current_setting('app.firm_id', true); c text := current_setting('app.client_id', true); r record; got integer; share integer;
BEGIN
  -- The job's ID holds its own firm and client (src/month/ids.ts), so a job of anyone else's is refused here.
  IF coalesce(c, '') = '' OR p_job !~ ('^close:' || f || ':' || c || ':\d{4}-\d{2}$') THEN RAISE EXCEPTION 'RELEASE_NOT_THIS_JOB: the job is not this client''s' USING ERRCODE = 'insufficient_privilege'; END IF;
  SELECT * INTO r FROM release_now();
  SELECT j.release_no INTO got FROM release_jobs j WHERE j.firm_id = f AND j.client_id = c AND j.job_id = p_job;
  IF got IS NULL THEN
    share := (learning_setting()).canary_percent;
    got := CASE WHEN r.canary_no IS NOT NULL AND release_bucket(f, r.canary_no, p_job) < share * 100 THEN r.canary_no ELSE r.active_no END;
    INSERT INTO release_jobs (firm_id, client_id, job_id, release_no, trial_no, shared_id) VALUES (f, c, p_job, got, r.canary_no, release_shared(p_shared)) ON CONFLICT DO NOTHING;
    SELECT j.release_no INTO got FROM release_jobs j WHERE j.firm_id = f AND j.client_id = c AND j.job_id = p_job;
  END IF;
  -- A job keeps its release to the end, unless that release was rolled back.
  RETURN CASE WHEN release_rolled_back(got) THEN r.active_no ELSE got END;
END $$;

-- ----- the comparison -----
-- Both sides of one trial: every job that ended, whatever its end. A job that failed counts, and counts as not accepted.
CREATE FUNCTION release_measure(p_no integer) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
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
  ), side AS (
    SELECT s.trial, count(e.job_id) AS jobs, count(*) FILTER (WHERE e.corrected) AS corrected, count(*) FILTER (WHERE e.critical) AS critical,
      count(e.minutes) AS with_minutes, round(avg(e.minutes), 2) AS minutes, round(avg(e.cost), 6) AS cost
    FROM (VALUES (true), (false)) s(trial) LEFT JOIN ended e ON e.trial = s.trial GROUP BY s.trial
  )
  SELECT jsonb_object_agg(CASE WHEN trial THEN 'canary' ELSE 'current' END, jsonb_build_object('jobs', jobs, 'corrected', corrected, 'critical', critical, 'withMinutes', with_minutes, 'minutes', minutes, 'cost', cost)) FROM side
$$;
-- waiting: too few jobs on a side. worse: on any one measure, by more than the founder allows. ok: neither.
CREATE FUNCTION release_verdict(p_measures jsonb) RETURNS text LANGUAGE plpgsql STABLE AS $$
DECLARE s learning_settings := learning_setting(); a jsonb := p_measures -> 'canary'; b jsonb := p_measures -> 'current'; ja numeric := (a ->> 'jobs')::numeric; jb numeric := (b ->> 'jobs')::numeric;
BEGIN
  IF (a ->> 'critical')::integer > 0 THEN RETURN 'worse'; END IF;
  IF s IS NULL OR ja < s.min_jobs OR jb < s.min_jobs THEN RETURN 'waiting'; END IF;
  IF 100 * (a ->> 'corrected')::numeric / ja > 100 * (b ->> 'corrected')::numeric / jb + s.corrected_points THEN RETURN 'worse'; END IF;
  IF (a ->> 'minutes')::numeric > (b ->> 'minutes')::numeric * (1 + s.minutes_percent / 100) THEN RETURN 'worse'; END IF;
  IF (a ->> 'cost')::numeric > (b ->> 'cost')::numeric * (1 + s.cost_percent / 100) THEN RETURN 'worse'; END IF;
  RETURN 'ok';
END $$;

-- ----- the canary, the promotion and the way back -----
-- Each client in the release, with its check on today's cases. No row: not checked since the cases changed.
CREATE FUNCTION release_checked(p_no integer) RETURNS TABLE (client_id text, passed boolean) LANGUAGE sql STABLE AS $$
  SELECT l.client_id, k.passed AND k.lessons = l.n
  FROM (SELECT x.client_id, count(*) AS n FROM release_lessons x WHERE x.firm_id = current_setting('app.firm_id', true) AND x.release_no = p_no GROUP BY x.client_id) l
  CROSS JOIN LATERAL (
    SELECT coalesce(max(c.set_version), 0) AS set_version, count(*) AS cases FROM lesson_cases c WHERE c.firm_id = current_setting('app.firm_id', true) AND c.client_id = l.client_id AND c.split = 'held_out'
      AND c.set_version = (SELECT max(v.set_version) FROM lesson_cases v WHERE v.firm_id = c.firm_id AND v.client_id = c.client_id)
  ) today
  LEFT JOIN release_checks k ON k.firm_id = current_setting('app.firm_id', true) AND k.release_no = p_no AND k.client_id = l.client_id AND k.set_version = today.set_version AND k.cases = today.cases
$$;
CREATE FUNCTION release_clean(p_no integer) RETURNS boolean LANGUAGE sql STABLE AS $$
  SELECT count(*) > 0 AND bool_and(coalesce(k.passed, false)) FROM release_checked(p_no) k
$$;
-- p_over: the active release the person was looking at. If it changed since, nothing is done.
CREATE FUNCTION release_canary(p_yes uuid, p_no integer, p_over integer) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE f text := release_turn(); who text := lesson_signoff_use(p_yes, 'try', NULL, p_no || ' over ' || p_over); r record;
BEGIN
  IF NOT release_person(who) THEN RAISE EXCEPTION 'RELEASE_NOT_ALLOWED: only a reviewer of this firm starts a canary' USING ERRCODE = 'insufficient_privilege'; END IF;
  SELECT * INTO r FROM release_now();
  IF r.canary_no = p_no THEN RETURN 'already'; END IF;
  IF r.canary_no IS NOT NULL THEN RAISE EXCEPTION 'RELEASE_BUSY: another release is being tried' USING ERRCODE = 'check_violation'; END IF;
  IF r.active_no <> p_over THEN RAISE EXCEPTION 'RELEASE_CHANGED: the release in use changed since you looked' USING ERRCODE = 'serialization_failure'; END IF;
  IF p_no = r.active_no THEN RAISE EXCEPTION 'RELEASE_IN_USE: this release is in use already' USING ERRCODE = 'check_violation'; END IF;
  IF learning_setting() IS NULL THEN RAISE EXCEPTION 'RELEASE_NO_SETTINGS: the canary''s share and stop rules are not set for this firm' USING ERRCODE = 'check_violation'; END IF;
  IF release_rolled_back(p_no) OR EXISTS (SELECT 1 FROM release_lessons l JOIN release_held() h ON h.client_id = l.client_id AND h.memory_id = l.memory_id WHERE l.firm_id = f AND l.release_no = p_no) THEN
    RAISE EXCEPTION 'RELEASE_ROLLED_BACK: this release, or a lesson in it, was rolled back' USING ERRCODE = 'check_violation';
  END IF;
  IF NOT release_clean(p_no) THEN RAISE EXCEPTION 'RELEASE_NOT_CLEAN: this release has not passed its check on today''s cases' USING ERRCODE = 'check_violation'; END IF;
  INSERT INTO release_events (firm_id, n, kind, release_no, active_no, canary_no, by_who, why) VALUES (f, r.n + 1, 'canary', p_no, r.active_no, p_no, who, 'asked');
  RETURN 'started';
END $$;

CREATE FUNCTION release_promote(p_yes uuid, p_no integer) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE f text := release_turn(); who text := lesson_signoff_use(p_yes, 'promote', NULL, p_no::text); r record; m jsonb; v text;
BEGIN
  IF NOT release_person(who) THEN RAISE EXCEPTION 'RELEASE_NOT_ALLOWED: only a reviewer of this firm promotes a release' USING ERRCODE = 'insufficient_privilege'; END IF;
  SELECT * INTO r FROM release_now();
  IF r.active_no = p_no THEN RETURN 'already'; END IF;
  IF r.canary_no IS DISTINCT FROM p_no THEN RAISE EXCEPTION 'RELEASE_NOT_TRIED: only the release being tried can be promoted' USING ERRCODE = 'check_violation'; END IF;
  IF NOT release_clean(p_no) THEN RAISE EXCEPTION 'RELEASE_NOT_CLEAN: this release has not passed its check on today''s cases' USING ERRCODE = 'check_violation'; END IF;
  m := release_measure(p_no);
  v := release_verdict(m);
  IF v <> 'ok' THEN RAISE EXCEPTION 'RELEASE_NOT_PROVEN: the canary''s verdict is "%"', v USING ERRCODE = 'check_violation'; END IF;
  INSERT INTO release_events (firm_id, n, kind, release_no, active_no, canary_no, by_who, why, measures) VALUES (f, r.n + 1, 'promote', p_no, p_no, NULL, who, 'asked', m);
  RETURN 'promoted';
END $$;

-- The one way back, whoever asks. It names the release to leave, so the same call twice goes back once.
CREATE FUNCTION release_back(p_who text, p_no integer, p_why text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE f text := release_turn(); r record; back integer;
BEGIN
  SELECT * INTO r FROM release_now();
  IF r.canary_no = p_no THEN
    back := r.active_no;
  ELSIF r.active_no = p_no AND p_no > 0 THEN
    -- The last release in use before this one that was not itself rolled back; with none, no lessons.
    SELECT e.active_no INTO back FROM release_events e WHERE e.firm_id = f AND e.active_no <> p_no AND NOT release_rolled_back(e.active_no) ORDER BY e.n DESC LIMIT 1;
    back := coalesce(back, 0);
  ELSE
    RETURN CASE WHEN release_rolled_back(p_no) THEN 'already' ELSE 'not in use' END;
  END IF;
  -- A canary tried on top of a release that is left behind ends with it.
  INSERT INTO release_events (firm_id, n, kind, release_no, active_no, canary_no, by_who, why, measures) VALUES (f, r.n + 1, 'rollback', p_no, back, NULL, p_who, p_why, release_measure(p_no));
  RETURN 'rolled back';
END $$;
CREATE FUNCTION release_rollback(p_yes uuid, p_no integer) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE who text := lesson_signoff_use(p_yes, 'back', NULL, p_no::text);
BEGIN
  IF NOT release_person(who) THEN RAISE EXCEPTION 'RELEASE_NOT_ALLOWED: only a reviewer of this firm rolls a release back' USING ERRCODE = 'insufficient_privilege'; END IF;
  RETURN release_back(who, p_no, 'asked');
END $$;
-- The founder's own command (scripts/release.sh), as the database's owner. The Worker may not call it.
CREATE FUNCTION release_rollback_founder(p_no integer) RETURNS text LANGUAGE sql SECURITY DEFINER SET search_path = public, pg_temp AS $$ SELECT release_back('founder', p_no, 'asked') $$;

-- The nightly look at the canary. It only ever rolls back: a promotion is a person's.
CREATE FUNCTION release_settle() RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE f text := release_turn(); r record; v text;
BEGIN
  SELECT * INTO r FROM release_now();
  -- A release that fails today's cases goes, also the one in use. Going back is always safe.
  IF EXISTS (SELECT 1 FROM release_checked(r.canary_no) k WHERE NOT k.passed) THEN PERFORM release_back('stop rule', r.canary_no, 'cases'); RETURN 'failed'; END IF;
  IF EXISTS (SELECT 1 FROM release_checked(r.active_no) k WHERE NOT k.passed) THEN PERFORM release_back('stop rule', r.active_no, 'cases'); RETURN 'failed'; END IF;
  IF r.canary_no IS NULL THEN RETURN 'none'; END IF;
  v := release_verdict(release_measure(r.canary_no));
  IF v = 'worse' THEN PERFORM release_back('stop rule', r.canary_no, 'worse'); END IF;
  RETURN v;
END $$;
-- A reviewer of this client says a job had a critical error. Its release stops now, with no count to wait for.
CREATE FUNCTION release_report_critical(p_yes uuid, p_job text) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE f text := release_turn(); c text := current_setting('app.client_id', true); who text := lesson_signoff_use(p_yes, 'critical', c, p_job); no integer;
BEGIN
  IF NOT release_person(who) OR NOT EXISTS (SELECT 1 FROM door_assignments a WHERE a.firm_id = f AND a.client_id = c AND a.user_id = who) THEN
    RAISE EXCEPTION 'RELEASE_NOT_ALLOWED: only a reviewer who works on this client reports an error in its month' USING ERRCODE = 'insufficient_privilege';
  END IF;
  SELECT j.release_no INTO no FROM release_jobs j WHERE j.firm_id = f AND j.client_id = c AND j.job_id = p_job;
  IF no IS NULL THEN RETURN 'unknown job'; END IF;
  INSERT INTO release_critical (firm_id, client_id, job_id, reported_by) VALUES (f, c, p_job, who) ON CONFLICT DO NOTHING;
  RETURN CASE WHEN no = 0 THEN 'recorded' ELSE release_back(who, no, 'critical') END;
END $$;

-- ----- what the firm's owner reads in their log -----
-- Written by the change itself, in its transaction: every way to make the change is in the log, and a refused or repeated one is not.
CREATE FUNCTION lesson_log() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE k jsonb := to_jsonb(NEW); f text := k ->> 'firm_id'; c text := k ->> 'client_id'; no text := k ->> 'release_no'; asked boolean;
BEGIN
  CASE TG_TABLE_NAME
    WHEN 'memory' THEN PERFORM activity_add(f, k ->> 'changed_by', CASE k ->> 'status' WHEN 'revoked' THEN 'lesson_revoke' ELSE 'lesson_approve' END, c, NULL, NULL);
    WHEN 'lesson_cases' THEN PERFORM activity_add(f, k ->> 'written_by', 'lesson_case', c, NULL, NULL);
    WHEN 'release_critical' THEN PERFORM activity_add(f, k ->> 'reported_by', 'lesson_critical', c, NULL, NULL);
    WHEN 'releases' THEN PERFORM activity_add(f, k ->> 'made_by', 'lesson_make', NULL, no, NULL);
    ELSE
      -- Taken back by a stop rule, by the founder or by a critical error: nobody at the firm pressed "take back".
      asked := k ->> 'why' = 'asked' AND k ->> 'by_who' <> 'founder';
      PERFORM activity_add(f, CASE WHEN asked THEN k ->> 'by_who' ELSE 'system:releases' END,
        CASE k ->> 'kind' WHEN 'canary' THEN 'lesson_try' WHEN 'promote' THEN 'lesson_promote' ELSE CASE WHEN asked THEN 'lesson_back' ELSE 'lesson_stopped' END END,
        NULL, no, CASE WHEN asked THEN NULL ELSE k ->> 'why' END);
  END CASE;
  RETURN NULL;
END $$;
CREATE TRIGGER lesson_log AFTER INSERT ON memory FOR EACH ROW EXECUTE FUNCTION lesson_log();
-- A new version of the set copies the old cases; only the one just written is news.
CREATE TRIGGER lesson_log AFTER INSERT ON lesson_cases FOR EACH ROW WHEN (NEW.case_id = 'page-' || NEW.set_version) EXECUTE FUNCTION lesson_log();
CREATE TRIGGER lesson_log AFTER INSERT ON releases FOR EACH ROW EXECUTE FUNCTION lesson_log();
CREATE TRIGGER lesson_log AFTER INSERT ON release_events FOR EACH ROW EXECUTE FUNCTION lesson_log();
CREATE TRIGGER lesson_log AFTER INSERT ON release_critical FOR EACH ROW EXECUTE FUNCTION lesson_log();

-- ----- the learning budget -----
CREATE FUNCTION learning_spent(p_month text) RETURNS bigint LANGUAGE sql STABLE AS $$
  -- A call that never came back stays at what it reserved.
  SELECT coalesce(sum(coalesce(s.micros, r.micros)), 0)::bigint FROM learning_spend r
  LEFT JOIN learning_spend s ON s.firm_id = r.firm_id AND s.call_id = r.call_id AND s.kind = 'settled'
  WHERE r.firm_id = current_setting('app.firm_id', true) AND r.kind = 'reserved' AND r.month = p_month
$$;
CREATE FUNCTION learning_reserve(p_call text, p_micros bigint) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE f text := release_turn(); m text := to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM'); s learning_settings := learning_setting();
BEGIN
  IF s IS NULL OR learning_spent(m) + p_micros > s.month_budget_micros THEN RETURN false; END IF;
  INSERT INTO learning_spend (firm_id, call_id, kind, month, micros) VALUES (f, p_call, 'reserved', m, p_micros);
  RETURN true;
END $$;
CREATE FUNCTION learning_settle(p_call text, p_micros bigint) RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public, pg_temp AS $$
  INSERT INTO learning_spend (firm_id, call_id, kind, month, micros)
    SELECT r.firm_id, r.call_id, 'settled', r.month, p_micros FROM learning_spend r
    WHERE r.firm_id = current_setting('app.firm_id', true) AND r.call_id = p_call AND r.kind = 'reserved' ON CONFLICT DO NOTHING
$$;
-- 'yes', or the stop rule that holds. A firm's dream of one week is one run, however many clients it has.
CREATE FUNCTION learning_may_dream() RETURNS text LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE s learning_settings := learning_setting(); f text := current_setting('app.firm_id', true); runs integer; passed boolean;
BEGIN
  IF s IS NULL THEN RETURN 'no settings'; END IF;
  IF learning_spent(to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM')) >= s.month_budget_micros THEN RETURN 'budget spent'; END IF;
  -- Counted from the founder's last settings: setting them again is how dreaming starts again.
  SELECT count(*), bool_or(x.ok) INTO runs, passed FROM (
    SELECT d.dream_id, bool_or(EXISTS (SELECT 1 FROM lesson_candidates k JOIN lesson_gate_reports g USING (firm_id, client_id, candidate_id)
      WHERE k.firm_id = d.firm_id AND k.client_id = d.client_id AND k.dream_id = d.dream_id AND g.result = 'passed')) AS ok
    FROM dreams d WHERE d.firm_id = f AND d.model IS NOT NULL AND d.at > s.at GROUP BY d.dream_id ORDER BY max(d.at) DESC LIMIT s.failed_dreams) x;
  IF runs >= s.failed_dreams AND NOT passed THEN RETURN 'nothing passing'; END IF;
  RETURN 'yes';
END $$;

GRANT CREATE ON SCHEMA public TO release_keeper;
DO $$
DECLARE f text;
BEGIN
  -- Inner parts first: nobody but the keeper runs them.
  FOREACH f IN ARRAY ARRAY['release_held()', 'release_person(text)', 'release_turn()', 'release_shared(text)', 'learning_setting()', 'release_verdict(jsonb)',
    'lesson_log()', 'release_checked(integer)', 'release_clean(integer)', 'release_back(text, integer, text)', 'learning_spent(text)', 'release_rolled_back(integer)', 'release_now()', 'release_bucket(text, integer, text)', 'release_rollback_founder(integer)',
    'release_make(uuid, text)', 'release_of_job(text, text)', 'release_measure(integer)', 'release_canary(uuid, integer, integer)', 'release_promote(uuid, integer)', 'release_rollback(uuid, integer)',
    'lesson_sign(text, text, text, text, text, text)', 'lesson_signoff_use(uuid, text, text, text)', 'lesson_approve_signed(uuid, uuid, text, text, text)', 'lesson_revoke_signed(uuid, uuid)',
    'release_settle()', 'release_report_critical(uuid, text)', 'learning_reserve(text, bigint)', 'learning_settle(text, bigint)', 'learning_may_dream()'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC', f);
    EXECUTE format('ALTER FUNCTION %s OWNER TO release_keeper', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO release_keeper', f);
  END LOOP;
END $$;
REVOKE CREATE ON SCHEMA public FROM release_keeper;
-- The keeper may approve and take back, and does so only for a sign-off. lesson_approver itself still has no member.
GRANT EXECUTE ON FUNCTION lesson_matches(text, text[]), lesson_approve(text, uuid, text, text, text), lesson_revoke(text, uuid), activity_add(text, text, text, text, text, text) TO release_keeper;
-- The case is written by step 43's keeper, who may read the older ones.
GRANT INSERT ON lesson_cases TO lesson_keeper;
GRANT EXECUTE ON FUNCTION lesson_signoff_use(uuid, text, text, text) TO lesson_keeper;
REVOKE ALL ON FUNCTION lesson_case_add(uuid, text, text, text) FROM PUBLIC;
GRANT CREATE ON SCHEMA public TO lesson_keeper;
ALTER FUNCTION lesson_case_add(uuid, text, text, text) OWNER TO lesson_keeper;
REVOKE CREATE ON SCHEMA public FROM lesson_keeper;
GRANT EXECUTE ON FUNCTION lesson_case_add(uuid, text, text, text), lesson_approve_signed(uuid, uuid, text, text, text), lesson_revoke_signed(uuid, uuid) TO ledger_app;
GRANT EXECUTE ON FUNCTION lesson_sign(text, text, text, text, text, text) TO ledger_auth;
GRANT EXECUTE ON FUNCTION release_rollback_founder(integer), release_now(), release_measure(integer) TO CURRENT_USER;
-- The last statement is the part's marker (src/db/dev-setup.ts).
GRANT EXECUTE ON FUNCTION release_make(uuid, text), release_of_job(text, text), release_measure(integer), release_canary(uuid, integer, integer), release_promote(uuid, integer), release_rollback(uuid, integer),
  release_settle(), release_report_critical(uuid, text), learning_reserve(text, bigint), learning_settle(text, bigint), learning_may_dream(), release_now() TO ledger_app;

-- Assumed by Claude:
-- - Any reviewer of the firm may make, try, promote or roll back a release. Each lesson in it was already approved by a reviewer who works on that client.
-- - A rolled-back release's new lessons all stay out of later releases, good ones too, until new evidence makes a new lesson.
-- - A critical error is what a reviewer reports as one. Nothing in the product decides that by itself.
-- - The share, the stop rules and the budget have no default: they are the founder's to choose.
