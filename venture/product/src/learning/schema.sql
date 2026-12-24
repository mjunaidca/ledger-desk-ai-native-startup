-- Step 43: the worker that learns. The rules are the founder's (docs/learning-rules.md); this file holds the ones a
-- database can hold, so a mistake in the code, or an AI fooled by a document, can't get round them.
--
--   experience           one row per ended job (one client's month), rejected and expired ones too: IDs, counts and cost
--   experience_items     what a person answered or refused in that job, masked, with whose word it was
--   dreams               each run of the dream, once
--   lesson_candidates    what a dream proposed. Never changed. The evidence rules are checked as it is written
--   lesson_cases         the client's own cases. The dream can't see the held-out ones
--   lesson_gate_reports  the gate's answers for a candidate: a pass is tried again when what it was tried on changed. The pass bar is a constraint
--   lesson_asks          each paid question to a model, written before it is asked, so a retry can't pay twice
--   memory               approved lessons, one row per version. Only lesson_approve and lesson_revoke write it
--
-- - Every table is behind both walls, firm and client, forced.
-- - The dream and the gate each have a role of their own, not the app's: neither can write memory.
-- - Approving and taking back belong to lesson_approver, which no login of ours holds: the functions are told who said yes and
--   can't see it for themselves. Step 44 gives the role out together with a page that records the signed-in reviewer's own yes.
-- Run last (src/db/dev-setup.ts PARTS): it needs the activity log's and the deletion part's functions, and pgvector.

DO $$
DECLARE r text;
BEGIN
  FOREACH r IN ARRAY ARRAY['lesson_dreamer', 'lesson_gate', 'lesson_keeper', 'lesson_approver'] LOOP
    BEGIN
      EXECUTE format('CREATE ROLE %I NOLOGIN NOBYPASSRLS', r);
    EXCEPTION WHEN duplicate_object OR unique_violation THEN NULL;
    END;
    IF NOT pg_has_role(current_user, r, 'SET') THEN
      EXECUTE format('GRANT %I TO %I WITH SET TRUE', r, current_user);
    END IF;
  END LOOP;
END $$;

CREATE TABLE experience (
  firm_id        text NOT NULL,
  client_id      text NOT NULL,
  -- The month's own ID in the case file, so a job written twice is one row.
  job_id         text NOT NULL,
  month          text NOT NULL CHECK (month ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  outcome        text NOT NULL CHECK (outcome IN ('finished', 'rejected', 'expired')),
  correlation_id text NOT NULL,
  -- IDs, fingerprints and counts only: what the worker was given, and what became of what it made.
  inputs         jsonb NOT NULL,
  output         jsonb NOT NULL,
  cost           numeric(18, 6) NOT NULL CHECK (cost >= 0),
  currency       text NOT NULL DEFAULT 'USD',
  finished_at    timestamptz NOT NULL,
  written_at     timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (firm_id, client_id, job_id),
  UNIQUE (firm_id, client_id, month),
  FOREIGN KEY (firm_id, client_id) REFERENCES door_clients (firm_id, client_id)
);

CREATE TABLE experience_items (
  firm_id      text NOT NULL,
  client_id    text NOT NULL,
  job_id       text NOT NULL,
  n            integer NOT NULL CHECK (n > 0),
  -- Whose word it is, set by our code from where it came. Only a reviewer's counts as evidence.
  source       text NOT NULL CHECK (source IN ('reviewer', 'client_document', 'supplier', 'chat', 'worker')),
  -- answer: this account is right. refused: this account is not. note: words only.
  kind         text NOT NULL CHECK (kind IN ('answer', 'refused', 'note')),
  words        text NOT NULL CHECK (length(words) BETWEEN 1 AND 500),
  from_account text,
  to_account   text,
  evidence_id  text NOT NULL,
  PRIMARY KEY (firm_id, client_id, job_id, n),
  FOREIGN KEY (firm_id, client_id, job_id) REFERENCES experience (firm_id, client_id, job_id)
);

CREATE TABLE dreams (
  firm_id     text NOT NULL,
  client_id   text NOT NULL,
  dream_id    text NOT NULL CHECK (dream_id ~ '^[A-Za-z0-9_-]{1,100}$'),
  at          timestamptz NOT NULL DEFAULT clock_timestamp(),
  -- Null: there was too little to dream about, and no model was asked.
  model       text,
  jobs_read   integer NOT NULL CHECK (jobs_read >= 0),
  refused     integer NOT NULL CHECK (refused >= 0),
  cost_micros bigint NOT NULL CHECK (cost_micros >= 0),
  PRIMARY KEY (firm_id, client_id, dream_id),
  FOREIGN KEY (firm_id, client_id) REFERENCES door_clients (firm_id, client_id)
);

CREATE TABLE lesson_candidates (
  firm_id        text NOT NULL,
  client_id      text NOT NULL,
  candidate_id   uuid NOT NULL DEFAULT gen_random_uuid(),
  dream_id       text NOT NULL,
  -- Of the words, the account and the jobs behind them: the same lesson on the same evidence is proposed once.
  fingerprint    text NOT NULL CHECK (fingerprint ~ '^[0-9a-f]{64}$'),
  match_words    text[] NOT NULL CHECK (cardinality(match_words) BETWEEN 1 AND 6),
  to_account     text NOT NULL CHECK (to_account ~ '^[A-Za-z0-9._:-]{1,40}$'),
  -- Written by our code from the fields beside it, never by a model.
  lesson         text NOT NULL CHECK (length(lesson) BETWEEN 1 AND 500),
  evidence_jobs  text[] NOT NULL,
  proposer_model text NOT NULL,
  at             timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (firm_id, client_id, candidate_id),
  UNIQUE (firm_id, client_id, fingerprint),
  -- So a report can only name the candidate's real author.
  UNIQUE (firm_id, client_id, candidate_id, proposer_model),
  FOREIGN KEY (firm_id, client_id) REFERENCES door_clients (firm_id, client_id)
);

CREATE TABLE lesson_cases (
  firm_id          text NOT NULL,
  client_id        text NOT NULL,
  set_version      integer NOT NULL CHECK (set_version > 0),
  case_id          text NOT NULL,
  split            text NOT NULL CHECK (split IN ('visible', 'held_out')),
  -- What the case is about, in the words of the person who wrote it, so a lesson that misses half of them fails.
  about            text NOT NULL,
  words            text NOT NULL CHECK (length(words) BETWEEN 1 AND 500),
  -- Null: nothing should be suggested here.
  expected_account text,
  written_by       text NOT NULL,
  PRIMARY KEY (firm_id, client_id, set_version, case_id),
  FOREIGN KEY (firm_id, client_id) REFERENCES door_clients (firm_id, client_id)
);

CREATE TABLE lesson_gate_reports (
  firm_id        text NOT NULL,
  client_id      text NOT NULL,
  candidate_id   uuid NOT NULL,
  -- 1, then one more each time a pass was tried again because the cases or the lessons in use had changed.
  try            integer NOT NULL DEFAULT 1 CHECK (try > 0),
  set_version    integer NOT NULL,
  -- The lessons already in use that the candidate was tried beside, by ID and version.
  baseline       text[] NOT NULL DEFAULT '{}',
  cases          integer NOT NULL CHECK (cases >= 0),
  targets        integer NOT NULL CHECK (targets >= 0),
  targets_right  integer NOT NULL CHECK (targets_right BETWEEN 0 AND targets),
  -- Targets that were not right before the lesson, are right with it, and are no line the dream could read.
  fixed          integer NOT NULL CHECK (fixed BETWEEN 0 AND targets_right),
  broken         text[] NOT NULL,
  proposer_model text NOT NULL,
  -- Null: the code checks failed, so no judge was asked.
  judge_model    text,
  judge_ok       boolean,
  judge_why      text CHECK (length(judge_why) <= 500),
  cost_micros    bigint NOT NULL DEFAULT 0,
  result         text NOT NULL CHECK (result IN ('passed', 'rejected')),
  at             timestamptz NOT NULL DEFAULT clock_timestamp(),
  -- A no is final (lesson_gate_order, below): a candidate is not tried again until it passes.
  PRIMARY KEY (firm_id, client_id, candidate_id, try),
  FOREIGN KEY (firm_id, client_id, candidate_id, proposer_model) REFERENCES lesson_candidates (firm_id, client_id, candidate_id, proposer_model),
  CONSTRAINT judge_is_not_the_author CHECK (judge_model IS DISTINCT FROM proposer_model),
  -- The founder's bar: every target case fixed, none broken, and another model's yes.
  CONSTRAINT pass_bar CHECK (result = 'rejected' OR (fixed > 0 AND targets_right = targets AND cardinality(broken) = 0 AND judge_model IS NOT NULL AND judge_ok IS TRUE))
);

CREATE TABLE lesson_asks (
  firm_id   text NOT NULL,
  client_id text NOT NULL,
  -- The work a model is asked to do: one dream, or one candidate's judge in one week.
  ask_key   text NOT NULL CHECK (length(ask_key) BETWEEN 1 AND 200),
  at        timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (firm_id, client_id, ask_key),
  FOREIGN KEY (firm_id, client_id) REFERENCES door_clients (firm_id, client_id)
);

CREATE TABLE memory (
  firm_id         text NOT NULL,
  client_id       text NOT NULL,
  memory_id       uuid NOT NULL,
  version         integer NOT NULL CHECK (version > 0),
  status          text NOT NULL CHECK (status IN ('verified', 'revoked')),
  -- Only the client it came from (the founder's choice, 24 December 2026). A shared lesson has no way in.
  scope           text NOT NULL DEFAULT 'client' CHECK (scope = 'client'),
  lesson          text NOT NULL,
  match_words     text[] NOT NULL,
  to_account      text NOT NULL,
  embedding       vector(1024) NOT NULL,
  embedding_model text NOT NULL,
  embedded_sha256 text NOT NULL,
  -- Where it came from: the candidate, and the jobs it was proposed from.
  candidate_id    uuid NOT NULL,
  -- The try of the gate that this approval rests on.
  gate_try        integer NOT NULL,
  evidence_jobs   text[] NOT NULL,
  changed_by      text NOT NULL,
  at              timestamptz NOT NULL DEFAULT clock_timestamp(),
  valid_until     timestamptz NOT NULL,
  PRIMARY KEY (firm_id, client_id, memory_id, version),
  UNIQUE (firm_id, client_id, candidate_id, version),
  FOREIGN KEY (firm_id, client_id, candidate_id, gate_try) REFERENCES lesson_gate_reports (firm_id, client_id, candidate_id, try),
  CONSTRAINT memory_embedding_matches CHECK (embedded_sha256 = encode(sha256(convert_to(lesson, 'UTF8')), 'hex'))
);

-- ----- the walls, and what each role may do -----
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['experience', 'experience_items', 'dreams', 'lesson_candidates', 'lesson_cases', 'lesson_gate_reports', 'lesson_asks', 'memory'] LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', t);
    EXECUTE format($p$CREATE POLICY two_walls ON %I FOR ALL TO ledger_app, lesson_dreamer, lesson_gate, lesson_keeper
      USING (firm_id = current_setting('app.firm_id', true) AND client_id = current_setting('app.client_id', true))
      WITH CHECK (firm_id = current_setting('app.firm_id', true) AND client_id = current_setting('app.client_id', true))$p$, t);
    -- As src/deletion/schema.sql does for every firm table: the eraser of one firm, and no new work for a leaving one.
    EXECUTE format('CREATE POLICY firm_eraser_one_firm ON %I FOR ALL TO firm_eraser USING (erasing_this(firm_id)) WITH CHECK (erasing_this(firm_id))', t);
    EXECUTE format('GRANT SELECT, UPDATE, DELETE ON %I TO firm_eraser', t);
    EXECUTE format('CREATE POLICY firm_not_leaving ON %I AS RESTRICTIVE FOR ALL TO ledger_app, lesson_dreamer, lesson_gate, lesson_keeper USING (NOT firm_leaving(firm_id)) WITH CHECK (NOT firm_leaving(firm_id))', t);
    -- Only ever added to: a row goes only when its firm leaves.
    EXECUTE format('CREATE TRIGGER %I BEFORE UPDATE OR DELETE ON %I FOR EACH ROW EXECUTE FUNCTION controls_refuse_change()', t || '_no_change', t);
    EXECUTE format('CREATE TRIGGER %I BEFORE TRUNCATE ON %I FOR EACH STATEMENT EXECUTE FUNCTION controls_refuse_change()', t || '_no_truncate', t);
  END LOOP;
END $$;
-- The dream never sees a held-out case, whatever its code asks.
CREATE POLICY dreamer_sees_visible_only ON lesson_cases AS RESTRICTIVE FOR SELECT TO lesson_dreamer USING (split = 'visible');

GRANT SELECT, INSERT ON experience, experience_items TO ledger_app;
GRANT SELECT ON dreams, lesson_candidates, lesson_gate_reports, memory TO ledger_app;
GRANT SELECT ON experience, experience_items, memory, lesson_cases TO lesson_dreamer;
GRANT SELECT, INSERT ON dreams, lesson_candidates TO lesson_dreamer;
GRANT SELECT ON lesson_candidates, lesson_cases, memory, experience, experience_items TO lesson_gate;
GRANT SELECT, INSERT ON lesson_gate_reports TO lesson_gate;
GRANT SELECT, INSERT ON lesson_asks TO lesson_dreamer, lesson_gate;
GRANT SELECT ON lesson_candidates, lesson_gate_reports, lesson_cases, experience, experience_items, door_members, door_assignments TO lesson_keeper;
GRANT SELECT, INSERT ON memory TO lesson_keeper;

-- ----- the evidence rules -----
-- A line's words hold all of a lesson's words, in any order and case. A mark the privacy step left, such as
-- [PRIVATE_PERSON], is no word: two hidden names are not one supplier (src/learning/words.ts holds the same rule).
CREATE FUNCTION lesson_matches(p_words text, p_match text[]) RETURNS boolean LANGUAGE sql IMMUTABLE AS $$
  SELECT cardinality(p_match) > 0 AND regexp_split_to_array(translate(regexp_replace(p_words, '\[(ACCOUNT_NUMBER|PRIVATE_ADDRESS|PRIVATE_DATE|PRIVATE_EMAIL|PRIVATE_PERSON|PRIVATE_PHONE|PRIVATE_URL|SECRET)\]', ' ', 'g'), 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz'), '[^a-z0-9]+') @> p_match
$$;
-- The finished jobs in which a reviewer gave this answer. Reads as the caller, inside the caller's walls.
CREATE FUNCTION lesson_jobs(p_match text[], p_account text) RETURNS text[] LANGUAGE sql STABLE AS $$
  SELECT coalesce(array_agg(DISTINCT i.job_id ORDER BY i.job_id), '{}') FROM experience_items i JOIN experience e USING (firm_id, client_id, job_id)
  WHERE e.outcome = 'finished' AND i.source = 'reviewer' AND i.kind = 'answer' AND i.to_account = p_account AND lesson_matches(i.words, p_match)
$$;
-- Whether a reviewer, in any finished job, answered another account or refused this one.
CREATE FUNCTION lesson_contradicted(p_match text[], p_account text) RETURNS boolean LANGUAGE sql STABLE AS $$
  SELECT EXISTS (SELECT 1 FROM experience_items i JOIN experience e USING (firm_id, client_id, job_id)
    WHERE e.outcome = 'finished' AND i.source = 'reviewer' AND lesson_matches(i.words, p_match)
      AND ((i.kind = 'answer' AND i.to_account IS DISTINCT FROM p_account) OR (i.kind = 'refused' AND i.to_account = p_account)))
$$;
CREATE FUNCTION lesson_check_evidence() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF cardinality(lesson_jobs(NEW.match_words, NEW.to_account)) < 3 OR lesson_jobs(NEW.match_words, NEW.to_account) IS DISTINCT FROM NEW.evidence_jobs THEN
    RAISE EXCEPTION 'LESSON_EVIDENCE: a lesson needs a reviewer''s answer in at least three finished jobs, and must name exactly those' USING ERRCODE = 'check_violation';
  END IF;
  IF lesson_contradicted(NEW.match_words, NEW.to_account) THEN
    RAISE EXCEPTION 'LESSON_EVIDENCE: a reviewer''s answer shows the opposite' USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER lesson_candidates_evidence BEFORE INSERT ON lesson_candidates FOR EACH ROW EXECUTE FUNCTION lesson_check_evidence();

-- ----- what stands now, and whether a pass still holds -----
-- The lessons in use: the newest version is verified, in date, and no finished month kept since shows the opposite.
-- Reads as the caller. The search (src/learning/memory.ts), the gate and the approval all use this one definition.
CREATE FUNCTION lesson_standing() RETURNS SETOF memory LANGUAGE sql STABLE AS $$
  SELECT m.* FROM memory m
  WHERE m.status = 'verified' AND m.valid_until > now()
    AND m.version = (SELECT max(v.version) FROM memory v WHERE v.firm_id = m.firm_id AND v.client_id = m.client_id AND v.memory_id = m.memory_id)
    AND NOT lesson_contradicted(m.match_words, m.to_account)
$$;
-- Whether a candidate's newest report was made on today's cases, beside today's lessons.
CREATE FUNCTION lesson_report_current(p_candidate uuid) RETURNS boolean LANGUAGE sql STABLE AS $$
  SELECT r.set_version = (SELECT max(set_version) FROM lesson_cases)
     AND r.cases = (SELECT count(*) FROM lesson_cases c WHERE c.split = 'held_out' AND c.set_version = r.set_version)
     AND r.baseline = (SELECT coalesce(array_agg(s.memory_id || ':' || s.version ORDER BY s.memory_id), '{}') FROM lesson_standing() s)
  FROM lesson_gate_reports r WHERE r.candidate_id = p_candidate ORDER BY r.try DESC LIMIT 1
$$;
CREATE FUNCTION lesson_gate_order() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM lesson_gate_reports r WHERE r.firm_id = NEW.firm_id AND r.client_id = NEW.client_id AND r.candidate_id = NEW.candidate_id AND r.result = 'rejected') THEN
    RAISE EXCEPTION 'LESSON_REJECTED: a rejected lesson is not tried again' USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER lesson_gate_reports_order BEFORE INSERT ON lesson_gate_reports FOR EACH ROW EXECUTE FUNCTION lesson_gate_order();

-- ----- the only two ways into memory: a reviewer of this client -----
CREATE FUNCTION lesson_person(p_who text) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
  SELECT EXISTS (SELECT 1 FROM door_members m JOIN door_assignments a ON a.firm_id = m.firm_id AND a.user_id = m.user_id
    WHERE m.firm_id = current_setting('app.firm_id', true) AND a.client_id = current_setting('app.client_id', true)
      AND m.user_id = p_who AND m.kind = 'human' AND 'reviewer' = ANY (m.roles))
$$;

CREATE FUNCTION lesson_approve(p_who text, p_candidate uuid, p_embedding text, p_model text, p_sha text) RETURNS uuid
  LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE f text := current_setting('app.firm_id', true); c text := current_setting('app.client_id', true); k lesson_candidates; had uuid; state text; t integer;
BEGIN
  IF NOT lesson_person(p_who) THEN RAISE EXCEPTION 'LESSON_NOT_ALLOWED: only a reviewer who works on this client approves a lesson' USING ERRCODE = 'insufficient_privilege'; END IF;
  -- One change to a client's lessons at a time: each approval is weighed against the lessons the one before it left.
  PERFORM pg_advisory_xact_lock(hashtextextended('lessons:' || f || ':' || c, 43));
  SELECT m.memory_id, m.status INTO had, state FROM memory m WHERE m.candidate_id = p_candidate ORDER BY m.version DESC LIMIT 1;
  IF state = 'revoked' THEN RAISE EXCEPTION 'LESSON_REVOKED: a reviewer took this lesson back' USING ERRCODE = 'check_violation'; END IF;
  IF had IS NOT NULL THEN RETURN had; END IF;
  SELECT max(r.try) INTO t FROM lesson_gate_reports r WHERE r.candidate_id = p_candidate;
  SELECT x.* INTO k FROM lesson_candidates x JOIN lesson_gate_reports r USING (firm_id, client_id, candidate_id) WHERE x.candidate_id = p_candidate AND r.try = t AND r.result = 'passed';
  IF k IS NULL THEN RAISE EXCEPTION 'LESSON_NOT_PASSED: this lesson has not passed its test' USING ERRCODE = 'check_violation'; END IF;
  IF lesson_report_current(p_candidate) IS NOT TRUE THEN RAISE EXCEPTION 'LESSON_STALE: the cases or the lessons in use changed after this lesson passed' USING ERRCODE = 'check_violation'; END IF;
  -- Something may have been answered since the gate ran.
  IF lesson_contradicted(k.match_words, k.to_account) THEN RAISE EXCEPTION 'LESSON_EVIDENCE: a reviewer''s answer now shows the opposite' USING ERRCODE = 'check_violation'; END IF;
  INSERT INTO memory (firm_id, client_id, memory_id, version, status, lesson, match_words, to_account, embedding, embedding_model, embedded_sha256, candidate_id, gate_try, evidence_jobs, changed_by, valid_until)
    VALUES (f, c, gen_random_uuid(), 1, 'verified', k.lesson, k.match_words, k.to_account, p_embedding::vector, p_model, p_sha, p_candidate, t, k.evidence_jobs, p_who, now() + interval '12 months')
    RETURNING memory_id INTO had;
  RETURN had;
END $$;

CREATE FUNCTION lesson_revoke(p_who text, p_memory uuid) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE m memory;
BEGIN
  IF NOT lesson_person(p_who) THEN RAISE EXCEPTION 'LESSON_NOT_ALLOWED: only a reviewer who works on this client takes a lesson back' USING ERRCODE = 'insufficient_privilege'; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended('lessons:' || current_setting('app.firm_id', true) || ':' || current_setting('app.client_id', true), 43));
  SELECT x.* INTO m FROM memory x WHERE x.memory_id = p_memory ORDER BY x.version DESC LIMIT 1;
  IF m IS NULL THEN RETURN 'missing'; END IF;
  IF m.status = 'revoked' THEN RETURN 'already'; END IF;
  m.version := m.version + 1; m.status := 'revoked'; m.changed_by := p_who; m.at := clock_timestamp();
  INSERT INTO memory SELECT m.*;
  RETURN 'revoked';
END $$;

GRANT CREATE ON SCHEMA public TO lesson_keeper;
DO $$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['lesson_person(text)', 'lesson_approve(text, uuid, text, text, text)', 'lesson_revoke(text, uuid)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC', f);
    EXECUTE format('ALTER FUNCTION %s OWNER TO lesson_keeper', f);
  END LOOP;
END $$;
REVOKE CREATE ON SCHEMA public FROM lesson_keeper;

-- What a dream and its judge cost belongs to no chat, month or tool call.
ALTER TABLE usage DROP CONSTRAINT usage_job_kind_check;
ALTER TABLE usage ADD CONSTRAINT usage_job_kind_check CHECK (job_kind IN ('month_close', 'chat_turn', 'mcp_call', 'document_ingest', 'dream'));
-- The last statement is the part's marker (src/db/dev-setup.ts).
GRANT EXECUTE ON FUNCTION lesson_approve(text, uuid, text, text, text), lesson_revoke(text, uuid) TO lesson_approver;

-- Assumed by Claude:
-- - A lesson stops after 12 months, or once a finished month in which a reviewer answered the opposite is kept, which is the night after that month ends (lesson_standing). The founder chose neither number nor rule; both answer the third worry, an old lesson that stays.
-- - The held-out cases are put in by the owner's own script, because a person writes them. No page for that exists yet.
