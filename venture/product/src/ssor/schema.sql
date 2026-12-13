-- The case file (SSoR): one matter for each client's month, and everything seen, claimed and
-- decided about it. Beside it, the outbox and the web events already accepted.
-- Applied after src/dsor/records/schema.sql, which makes the role ledger_app.
--
-- The rules are the door's: every table carries the firm under forced row-level security, the app
-- only reads and inserts, and nothing is updated or deleted. A month's state is its last
-- transition; a correction is a new record that names the one it replaces.
--
-- The case file tracks. It never authorises a door action, so no door table refers to it.

CREATE SEQUENCE case_seq;

CREATE TABLE matters (
  matter_id   text PRIMARY KEY,
  firm_id     text NOT NULL,
  client_id   text NOT NULL,
  month       text NOT NULL CHECK (month ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  workflow_id text NOT NULL UNIQUE CHECK (workflow_id ~ '^[A-Za-z0-9_-]{1,100}$'),
  -- The state the month opened in, always 'starting'. Where it stands now is in matter_transitions.
  state       text NOT NULL CHECK (state = 'starting'),
  started_at  timestamptz NOT NULL,
  -- The lasting lock: one month for one client, for as long as the row exists.
  UNIQUE (firm_id, client_id, month),
  UNIQUE (firm_id, matter_id)
);

-- Two writers moving one month at the same moment both try the same step number; one gets in.
CREATE TABLE matter_transitions (
  matter_id  text NOT NULL,
  step       int  NOT NULL CHECK (step >= 1),
  firm_id    text NOT NULL,
  from_state text NOT NULL,
  -- 'starting' is missing on purpose: only a starting month may be started, so none goes back to it.
  to_state   text NOT NULL CHECK (to_state IN ('started', 'waiting_answer', 'waiting_approval', 'waiting_signature', 'finished', 'expired', 'rejected', 'stopped', 'outcome_unknown')),
  at         timestamptz NOT NULL,
  written_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (matter_id, step),
  FOREIGN KEY (firm_id, matter_id) REFERENCES matters (firm_id, matter_id)
);

CREATE FUNCTION matter_check_move() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE last_step int; last_state text;
BEGIN
  SELECT step, to_state INTO last_step, last_state FROM matter_transitions WHERE matter_id = NEW.matter_id ORDER BY step DESC LIMIT 1;
  IF last_state IN ('finished', 'expired', 'rejected') THEN
    RAISE EXCEPTION 'FINAL: this month is % and cannot move again', last_state USING ERRCODE = 'restrict_violation';
  END IF;
  IF NEW.step <> coalesce(last_step, 0) + 1 OR NEW.from_state <> coalesce(last_state, 'starting') THEN
    RAISE EXCEPTION 'OUT_OF_ORDER: a move must follow the month''s last one' USING ERRCODE = 'restrict_violation';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER matter_transitions_in_order BEFORE INSERT ON matter_transitions FOR EACH ROW EXECUTE FUNCTION matter_check_move();

CREATE TABLE case_records (
  record_id        text PRIMARY KEY,
  seq              bigint NOT NULL UNIQUE,
  firm_id          text NOT NULL,
  matter_id        text NOT NULL,
  kind             text NOT NULL CHECK (kind IN ('episode', 'claim', 'decision')),
  source           text NOT NULL,
  origin           text NOT NULL,
  -- Two times: when it happened, and when it was written here. The app cannot set the second.
  occurred_at      timestamptz NOT NULL,
  recorded_at      timestamptz NOT NULL DEFAULT clock_timestamp(),
  body             jsonb NOT NULL,
  supersedes       text,
  rule_ids         text[] NOT NULL DEFAULT '{}',
  rulebook_version text,
  -- IDs of the door's decisions, intents and documents. Pointers only.
  evidence         text[] NOT NULL DEFAULT '{}',
  idempotency_key  text NOT NULL,
  FOREIGN KEY (firm_id, matter_id) REFERENCES matters (firm_id, matter_id),
  UNIQUE (matter_id, record_id),
  UNIQUE (matter_id, idempotency_key),
  -- A correction names a record of the same matter, and a record is corrected once.
  FOREIGN KEY (matter_id, supersedes) REFERENCES case_records (matter_id, record_id),
  UNIQUE (supersedes),
  CONSTRAINT origin_follows_source CHECK (
    (source, origin) IN (('door', 'observed'), ('reviewer_link', 'confirmed'), ('document', 'reported'), ('person_message', 'reported'), ('worker', 'inferred'))
  ),
  CONSTRAINT decision_names_its_rules CHECK (
    kind <> 'decision' OR (cardinality(rule_ids) > 0 AND coalesce(rulebook_version, '') <> '')
  )
);

-- What the scheduled check found to disagree, for a person to look at. Nothing acts on a row here.
-- It names a client and a month and not a matter, because a lost web event leaves a month with no matter.
CREATE TABLE mismatches (
  mismatch_id text PRIMARY KEY,
  firm_id     text NOT NULL,
  client_id   text NOT NULL,
  month       text NOT NULL,
  what        text NOT NULL CHECK (what IN ('never_opened', 'never_started', 'workflow_missing', 'workflow_ended', 'workflow_still_running', 'entry_not_asked', 'entry_left_behind', 'event_not_recorded')),
  detail      text NOT NULL,
  -- The same key is the same mismatch, so finding it again every day adds nothing.
  key         text NOT NULL,
  found_at    timestamptz NOT NULL DEFAULT clock_timestamp(),
  UNIQUE (firm_id, key),
  UNIQUE (firm_id, mismatch_id)
);

-- What must be announced, written in the same transaction as the change it announces.
CREATE TABLE outbox (
  outbox_id  text PRIMARY KEY,
  n          bigint NOT NULL DEFAULT nextval('case_seq'),
  firm_id    text NOT NULL,
  topic      text NOT NULL CHECK (topic IN ('month.started', 'month.finished', 'month.expired', 'month.rejected', 'month.stopped', 'month.outcome_unknown', 'month.mismatch')),
  matter_id  text,
  mismatch_id text,
  created_at timestamptz NOT NULL DEFAULT now(),
  -- Set once, when the row has been delivered, by outbox_mark_sent() below and by nothing else.
  sent_at    timestamptz,
  FOREIGN KEY (firm_id, matter_id) REFERENCES matters (firm_id, matter_id),
  FOREIGN KEY (firm_id, mismatch_id) REFERENCES mismatches (firm_id, mismatch_id),
  UNIQUE (mismatch_id),
  CONSTRAINT about_one_thing CHECK (
    (topic = 'month.mismatch' AND mismatch_id IS NOT NULL AND matter_id IS NULL) OR (topic <> 'month.mismatch' AND mismatch_id IS NULL AND matter_id IS NOT NULL)
  )
);

-- Said once for a month, whoever writes it. A month may stop, go on and stop again, so those two are not here.
CREATE UNIQUE INDEX outbox_said_once ON outbox (matter_id, topic) WHERE topic NOT IN ('month.stopped', 'month.outcome_unknown');

-- A web event's ID, claimed once. The hash tells a repeat from a different event under the same ID.
CREATE TABLE web_events (
  firm_id     text NOT NULL,
  event_id    text NOT NULL,
  client_id   text NOT NULL,
  month       text NOT NULL,
  body_hash   text NOT NULL,
  received_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (firm_id, event_id)
);

-- ----- never changed, by anyone -----

CREATE FUNCTION case_refuse_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'IMMUTABLE: % on % is refused; the case file is only ever added to', TG_OP, TG_TABLE_NAME
    USING ERRCODE = 'restrict_violation';
END $$;

-- The outbox is not in this list, because a delivered row is marked as sent. That is its only change.
CREATE FUNCTION outbox_only_sent_once() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'UPDATE' AND OLD.sent_at IS NULL AND NEW.sent_at IS NOT NULL AND to_jsonb(OLD) - 'sent_at' = to_jsonb(NEW) - 'sent_at' THEN
    RETURN NEW;
  END IF;
  RAISE EXCEPTION 'IMMUTABLE: % on outbox is refused; a row is only ever marked as sent, once', TG_OP USING ERRCODE = 'restrict_violation';
END $$;
CREATE TRIGGER outbox_no_change BEFORE UPDATE OR DELETE ON outbox FOR EACH ROW EXECUTE FUNCTION outbox_only_sent_once();
CREATE TRIGGER outbox_no_truncate BEFORE TRUNCATE ON outbox FOR EACH STATEMENT EXECUTE FUNCTION case_refuse_change();

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['matters', 'matter_transitions', 'case_records', 'web_events', 'mismatches'] LOOP
    EXECUTE format('CREATE TRIGGER %I BEFORE UPDATE OR DELETE ON %I FOR EACH ROW EXECUTE FUNCTION case_refuse_change()', t || '_no_change', t);
    EXECUTE format('CREATE TRIGGER %I BEFORE TRUNCATE ON %I FOR EACH STATEMENT EXECUTE FUNCTION case_refuse_change()', t || '_no_truncate', t);
  END LOOP;
END $$;

-- ----- the first wall, forced, on every table -----

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['matters', 'matter_transitions', 'case_records', 'outbox', 'web_events', 'mismatches'] LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', t);
    EXECUTE format($p$CREATE POLICY firm_wall ON %I
      USING (firm_id = current_setting('app.firm_id', true))
      WITH CHECK (firm_id = current_setting('app.firm_id', true))$p$, t);
  END LOOP;
END $$;

-- Columns the app may not write are left out: the time a record was written, and whether a row was sent.
GRANT USAGE ON SEQUENCE case_seq TO ledger_app;
GRANT SELECT ON matters, matter_transitions, case_records, outbox, web_events, mismatches TO ledger_app;
GRANT INSERT ON matters TO ledger_app;
GRANT INSERT (matter_id, step, firm_id, from_state, to_state, at) ON matter_transitions TO ledger_app;
GRANT INSERT (record_id, seq, firm_id, matter_id, kind, source, origin, occurred_at, body, supersedes, rule_ids, rulebook_version, evidence, idempotency_key) ON case_records TO ledger_app;
GRANT INSERT (outbox_id, firm_id, topic, matter_id, mismatch_id) ON outbox TO ledger_app;
GRANT INSERT (mismatch_id, firm_id, client_id, month, what, detail, key) ON mismatches TO ledger_app;
GRANT INSERT (event_id, firm_id, client_id, month, body_hash) ON web_events TO ledger_app;

-- ----- marking an announcement as sent -----

-- The app is never given UPDATE. One function sets the time on one unsent row of the caller's own
-- firm. It runs as a role that can change that one column, and the wall above still applies to it.
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'outbox_marker') THEN
    CREATE ROLE outbox_marker NOLOGIN NOBYPASSRLS;
  END IF;
  -- An owner who is not a superuser (as on Neon) may hand the function over only to a role it can act as.
  EXECUTE format('GRANT outbox_marker TO %I WITH SET TRUE', current_user);
END $$;
GRANT SELECT (outbox_id, firm_id, sent_at), UPDATE (sent_at) ON outbox TO outbox_marker;

CREATE FUNCTION outbox_mark_sent(text) RETURNS boolean
  LANGUAGE sql VOLATILE SECURITY DEFINER SET search_path = pg_catalog, pg_temp
  AS 'WITH marked AS (UPDATE public.outbox SET sent_at = clock_timestamp() WHERE outbox_id = $1 AND sent_at IS NULL RETURNING outbox_id) SELECT EXISTS (SELECT 1 FROM marked)';
REVOKE ALL ON FUNCTION outbox_mark_sent(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION outbox_mark_sent(text) TO ledger_app;
-- Taking a function over needs the right to create in the schema, for that moment only.
GRANT CREATE ON SCHEMA public TO outbox_marker;
ALTER FUNCTION outbox_mark_sent(text) OWNER TO outbox_marker;
REVOKE CREATE ON SCHEMA public FROM outbox_marker;
