-- Step 30: deleting a firm that leaves, with proof. The founder's choice of 21 December 2026 (decision log): after the
-- firm takes its export, its clients' figures, documents, chats and names are deleted within 30 days; the record of
-- who approved and signed what is kept 30 days more with its content erased, then deleted.
--
-- Who can delete: firm_eraser, a role that cannot log in and cannot pass the walls. The founder's own script steps
-- into it (scripts/delete-company.ts); the Worker never can (test/cross-tenant/every-table.node.ts). It reaches only
-- the firm named in app.erasing, and only while that firm has a deletion run that is not finished. The guards that
-- keep the records append-only still refuse everyone else, and TRUNCATE for everyone.
--
-- What is kept: deletion_runs and deletion_steps, the record of each deletion (the lineage). They hold the firm's ID,
-- store names, counts and times, never a client's data, and they are only ever added to.

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'firm_eraser') THEN
    CREATE ROLE firm_eraser NOLOGIN NOBYPASSRLS;
  END IF;
  IF NOT pg_has_role(current_user, 'firm_eraser', 'SET') THEN
    EXECUTE format('GRANT firm_eraser TO %I WITH SET TRUE', current_user);
  END IF;
END $$;

CREATE TABLE deletion_runs (
  run_id          uuid PRIMARY KEY,
  firm_id         text NOT NULL,
  stage           text NOT NULL CHECK (stage IN ('content', 'proof', 'conversation')),
  -- A conversation run deletes one conversation's object, by its name, and nothing else (scripts/delete-conversation.ts).
  conversation    text CHECK (conversation ~ '^(chat|month):[A-Za-z0-9_:-]{1,200}$'),
  -- Who at our company asked, and when the firm was given its export (the content stage needs it).
  asked_by        text NOT NULL CHECK (length(asked_by) BETWEEN 1 AND 80),
  export_given_at timestamptz,
  asked_at        timestamptz NOT NULL DEFAULT clock_timestamp(),
  UNIQUE NULLS NOT DISTINCT (firm_id, stage, conversation),
  CONSTRAINT content_needs_export CHECK (stage <> 'content' OR export_given_at IS NOT NULL),
  CONSTRAINT conversation_names_one CHECK ((stage = 'conversation') = (conversation IS NOT NULL))
);
CREATE TABLE deletion_steps (
  run_id       uuid NOT NULL REFERENCES deletion_runs (run_id),
  firm_id      text NOT NULL,
  store        text NOT NULL CHECK (store ~ '^[a-z][a-zA-Z0-9_:/-]{0,80}$'),
  action       text NOT NULL CHECK (action IN ('deleted', 'erased', 'checked', 'could_not', 'finished')),
  before_count bigint,
  after_count  bigint,
  note         text CHECK (length(note) <= 400),
  done_at      timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (run_id, store)
);

-- The proof stage comes only after the content stage finished, and 30 days after it finished. The function belongs to
-- firm_eraser (below), the one role that may read the record of a deletion, so it sees the rows on Neon too, where the
-- owner is no superuser and the forced row security would hide them from it.
CREATE FUNCTION deletion_proof_waits() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  IF NEW.stage = 'proof' AND NOT EXISTS (
    SELECT 1 FROM deletion_runs r JOIN deletion_steps s ON s.run_id = r.run_id AND s.store = 'finished'
    WHERE r.firm_id = NEW.firm_id AND r.stage = 'content' AND s.done_at <= clock_timestamp() - interval '30 days'
  ) THEN
    RAISE EXCEPTION 'TOO_EARLY: the approval proof is kept 30 days after the content stage finished' USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER deletion_proof_waits BEFORE INSERT ON deletion_runs FOR EACH ROW EXECUTE FUNCTION deletion_proof_waits();

CREATE FUNCTION deletion_refuse_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'IMMUTABLE: % on % is refused; the record of a deletion is only ever added to', TG_OP, TG_TABLE_NAME USING ERRCODE = 'restrict_violation';
END $$;
CREATE TRIGGER deletion_runs_no_change BEFORE UPDATE OR DELETE ON deletion_runs FOR EACH ROW EXECUTE FUNCTION deletion_refuse_change();
CREATE TRIGGER deletion_runs_no_truncate BEFORE TRUNCATE ON deletion_runs FOR EACH STATEMENT EXECUTE FUNCTION deletion_refuse_change();
CREATE TRIGGER deletion_steps_no_change BEFORE UPDATE OR DELETE ON deletion_steps FOR EACH ROW EXECUTE FUNCTION deletion_refuse_change();
CREATE TRIGGER deletion_steps_no_truncate BEFORE TRUNCATE ON deletion_steps FOR EACH STATEMENT EXECUTE FUNCTION deletion_refuse_change();

ALTER TABLE deletion_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE deletion_runs FORCE ROW LEVEL SECURITY;
ALTER TABLE deletion_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE deletion_steps FORCE ROW LEVEL SECURITY;
-- The eraser lists every run, to find the ones waiting; it adds a run or a step only for the firm it is erasing.
CREATE POLICY eraser_lists ON deletion_runs FOR SELECT TO firm_eraser USING (true);
CREATE POLICY eraser_adds ON deletion_runs FOR INSERT TO firm_eraser WITH CHECK (firm_id = current_setting('app.erasing', true));
CREATE POLICY eraser_lists ON deletion_steps FOR SELECT TO firm_eraser USING (true);
CREATE POLICY eraser_adds ON deletion_steps FOR INSERT TO firm_eraser WITH CHECK (
  firm_id = current_setting('app.erasing', true) AND EXISTS (SELECT 1 FROM deletion_runs r WHERE r.run_id = deletion_steps.run_id AND r.firm_id = deletion_steps.firm_id)
);
GRANT SELECT, INSERT ON deletion_runs, deletion_steps TO firm_eraser;

-- True only for the eraser, for the firm it is erasing, while that firm has a run that is not finished. A
-- conversation's run touches no table, so it opens none.
CREATE FUNCTION erasing_this(firm text) RETURNS boolean LANGUAGE sql STABLE SET search_path = public, pg_temp AS $$
  SELECT current_user = 'firm_eraser' AND firm IS NOT NULL AND firm = current_setting('app.erasing', true)
    AND EXISTS (SELECT 1 FROM deletion_runs r WHERE r.firm_id = firm AND r.stage IN ('content', 'proof')
                AND NOT EXISTS (SELECT 1 FROM deletion_steps s WHERE s.run_id = r.run_id AND s.store = 'finished'))
$$;

-- Whether a firm's deletion has been asked for (a content or proof run exists). Read as firm_eraser, the one role that
-- may read the record of deletions; any role may ask, and learns only yes or no for the firm it names.
CREATE FUNCTION firm_leaving(firm text) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
  SELECT EXISTS (SELECT 1 FROM deletion_runs r WHERE r.firm_id = firm AND r.stage IN ('content', 'proof'))
$$;
-- Whether a firm has a content or proof run that is not finished, for the sign-in function below.
CREATE FUNCTION firm_run_open(firm text) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
  SELECT EXISTS (SELECT 1 FROM deletion_runs r WHERE r.firm_id = firm AND r.stage IN ('content', 'proof')
                 AND NOT EXISTS (SELECT 1 FROM deletion_steps s WHERE s.run_id = r.run_id AND s.store = 'finished'))
$$;
GRANT CREATE ON SCHEMA public TO firm_eraser;
ALTER FUNCTION firm_leaving(text) OWNER TO firm_eraser;
ALTER FUNCTION firm_run_open(text) OWNER TO firm_eraser;
ALTER FUNCTION deletion_proof_waits() OWNER TO firm_eraser;
REVOKE CREATE ON SCHEMA public FROM firm_eraser;
REVOKE ALL ON FUNCTION firm_run_open(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION firm_run_open(text) TO firm_eraser;
DO $$ BEGIN EXECUTE format('GRANT EXECUTE ON FUNCTION firm_run_open(text) TO %I', current_user); END $$;

-- The eraser reaches every table that holds a firm's rows, for its one firm. New tables join by the same rule.
DO $$
DECLARE t text;
BEGIN
  FOR t IN SELECT c.relname FROM pg_class c JOIN pg_namespace s ON s.oid = c.relnamespace
           WHERE s.nspname = 'public' AND c.relkind = 'r' AND c.relname NOT IN ('deletion_runs', 'deletion_steps')
             AND EXISTS (SELECT 1 FROM pg_attribute a WHERE a.attrelid = c.oid AND a.attname = 'firm_id' AND NOT a.attisdropped)
  LOOP
    -- The eraser: only the firm named in app.erasing, and only while that firm's run is open (erasing_this).
    EXECUTE format('CREATE POLICY firm_eraser_one_firm ON %I FOR ALL TO firm_eraser USING (erasing_this(firm_id)) WITH CHECK (erasing_this(firm_id))', t);
    EXECUTE format('GRANT SELECT, UPDATE, DELETE ON %I TO firm_eraser', t);
    -- The app: from the moment a firm's deletion is asked for, none of its rows can be read or written, by any request
    -- or scheduled job, so nothing new appears behind the deletion (fear F) and a person of two firms reaches only the other.
    EXECUTE format('CREATE POLICY firm_not_leaving ON %I AS RESTRICTIVE FOR ALL TO ledger_app USING (NOT firm_leaving(firm_id)) WITH CHECK (NOT firm_leaving(firm_id))', t);
  END LOOP;
END $$;
-- The erasure record appended to each matter's case file.
GRANT INSERT ON case_records TO firm_eraser;
GRANT USAGE ON SEQUENCE case_seq TO firm_eraser;
-- Sign-in's tables have no firm column, so the eraser gets no right on them at all. Its one way in is this function,
-- which runs as the tables' owner, takes the firm from app.erasing, needs that firm's run open, and runs only the
-- fixed statement named. A person who also belongs to another firm keeps every way in to that firm.
CREATE FUNCTION deletion_sign_in(p_store text) RETURNS bigint LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE f text := nullif(current_setting('app.erasing', true), ''); n bigint := 0;
BEGIN
  IF f IS NULL OR NOT firm_run_open(f) THEN
    RAISE EXCEPTION 'NO_OPEN_RUN: sign-in is deleted only for a firm whose deletion run is open' USING ERRCODE = 'insufficient_privilege';
  END IF;
  CREATE TEMP TABLE IF NOT EXISTS pg_temp.leaving_alone (user_id text PRIMARY KEY) ON COMMIT DROP;
  TRUNCATE pg_temp.leaving_alone;
  INSERT INTO pg_temp.leaving_alone SELECT m."userId" FROM "member" m WHERE m."organizationId" = f
    AND NOT EXISTS (SELECT 1 FROM "member" o WHERE o."userId" = m."userId" AND o."organizationId" <> f);
  PERFORM set_config('app.erasing_sign_in', f, true);
  CASE p_store
    WHEN 'auth:invitation' THEN DELETE FROM "invitation" WHERE "organizationId" = f;
    -- A person of two firms keeps their session; it only stops pointing at the firm that left.
    WHEN 'auth:session' THEN
      DELETE FROM "session" WHERE "userId" IN (SELECT user_id FROM pg_temp.leaving_alone);
      GET DIAGNOSTICS n = ROW_COUNT;
      UPDATE "session" SET "activeOrganizationId" = NULL WHERE "activeOrganizationId" = f;
      PERFORM set_config('app.erasing_sign_in', '', true);
      RETURN n;
    -- An app's yes for this firm ends for everyone; a person of this firm alone loses every app token.
    WHEN 'auth:oauthConsent' THEN DELETE FROM "oauthConsent" WHERE "referenceId" = f OR "userId" IN (SELECT user_id FROM pg_temp.leaving_alone);
    WHEN 'auth:oauthAccessToken' THEN DELETE FROM "oauthAccessToken" WHERE "userId" IN (SELECT user_id FROM pg_temp.leaving_alone);
    WHEN 'auth:oauthRefreshToken' THEN DELETE FROM "oauthRefreshToken" WHERE "userId" IN (SELECT user_id FROM pg_temp.leaving_alone);
    WHEN 'auth:passkey' THEN DELETE FROM "passkey" WHERE "userId" IN (SELECT user_id FROM pg_temp.leaving_alone);
    WHEN 'auth:account' THEN DELETE FROM "account" WHERE "userId" IN (SELECT user_id FROM pg_temp.leaving_alone);
    WHEN 'auth:reviewerCheck' THEN DELETE FROM "reviewerCheck" WHERE "memberId" IN (SELECT id FROM "member" WHERE "organizationId" = f);
    -- A person is deleted before their membership: once the membership is gone, nothing says they were this firm's.
    WHEN 'auth:user' THEN DELETE FROM "user" WHERE id IN (SELECT user_id FROM pg_temp.leaving_alone);
    WHEN 'auth:member' THEN DELETE FROM "member" WHERE "organizationId" = f;
    WHEN 'auth:organization' THEN DELETE FROM "organization" WHERE id = f;
    -- The check: what is left of the firm's ways in.
    WHEN 'check:content' THEN
      SELECT (SELECT count(*) FROM "invitation" WHERE "organizationId" = f)
           + (SELECT count(*) FROM "session" WHERE "activeOrganizationId" = f OR "userId" IN (SELECT user_id FROM pg_temp.leaving_alone))
           + (SELECT count(*) FROM "oauthConsent" WHERE "referenceId" = f OR "userId" IN (SELECT user_id FROM pg_temp.leaving_alone))
           + (SELECT count(*) FROM "oauthAccessToken" WHERE "userId" IN (SELECT user_id FROM pg_temp.leaving_alone))
           + (SELECT count(*) FROM "oauthRefreshToken" WHERE "userId" IN (SELECT user_id FROM pg_temp.leaving_alone))
           + (SELECT count(*) FROM "passkey" WHERE "userId" IN (SELECT user_id FROM pg_temp.leaving_alone))
           + (SELECT count(*) FROM "account" WHERE "userId" IN (SELECT user_id FROM pg_temp.leaving_alone)) INTO n;
      PERFORM set_config('app.erasing_sign_in', '', true);
      RETURN n;
    WHEN 'check:proof' THEN
      SELECT (SELECT count(*) FROM "organization" WHERE id = f) + (SELECT count(*) FROM "member" WHERE "organizationId" = f) INTO n;
      PERFORM set_config('app.erasing_sign_in', '', true);
      RETURN n;
    ELSE RAISE EXCEPTION 'UNKNOWN_STORE: %', p_store;
  END CASE;
  GET DIAGNOSTICS n = ROW_COUNT;
  PERFORM set_config('app.erasing_sign_in', '', true);
  RETURN n;
END $$;
REVOKE ALL ON FUNCTION deletion_sign_in(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION deletion_sign_in(text) TO firm_eraser;

-- ----- The append-only guards, again: the same refusal, except for the eraser of one firm -----
CREATE OR REPLACE FUNCTION case_refuse_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP IN ('UPDATE', 'DELETE') AND erasing_this(to_jsonb(OLD) ->> 'firm_id') THEN
    RETURN CASE WHEN TG_OP = 'DELETE' THEN OLD ELSE NEW END;
  END IF;
  RAISE EXCEPTION 'IMMUTABLE: % on % is refused; the case file is only ever added to', TG_OP, TG_TABLE_NAME
    USING ERRCODE = 'restrict_violation';
END $$;
CREATE OR REPLACE FUNCTION outbox_only_sent_once() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'DELETE' AND erasing_this(OLD.firm_id) THEN
    RETURN OLD;
  END IF;
  IF TG_OP = 'UPDATE' AND OLD.sent_at IS NULL AND NEW.sent_at IS NOT NULL AND to_jsonb(OLD) - 'sent_at' = to_jsonb(NEW) - 'sent_at' THEN
    RETURN NEW;
  END IF;
  RAISE EXCEPTION 'IMMUTABLE: % on outbox is refused; a row is only ever marked as sent, once', TG_OP USING ERRCODE = 'restrict_violation';
END $$;
CREATE OR REPLACE FUNCTION door_refuse_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP IN ('UPDATE', 'DELETE') AND erasing_this(to_jsonb(OLD) ->> 'firm_id') THEN
    RETURN CASE WHEN TG_OP = 'DELETE' THEN OLD ELSE NEW END;
  END IF;
  RAISE EXCEPTION 'IMMUTABLE: % on % is refused; the door''s records are only ever added to', TG_OP, TG_TABLE_NAME
    USING ERRCODE = 'restrict_violation';
END $$;
CREATE OR REPLACE FUNCTION ledger_refuse_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP IN ('UPDATE', 'DELETE') AND erasing_this(to_jsonb(OLD) ->> 'firm_id') THEN
    RETURN CASE WHEN TG_OP = 'DELETE' THEN OLD ELSE NEW END;
  END IF;
  RAISE EXCEPTION 'IMMUTABLE: % on % is refused; a correction is a new entry that reverses the old one', TG_OP, TG_TABLE_NAME
    USING ERRCODE = 'restrict_violation';
END $$;
CREATE OR REPLACE FUNCTION usage_refuse_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP IN ('UPDATE', 'DELETE') AND erasing_this(to_jsonb(OLD) ->> 'firm_id') THEN
    RETURN CASE WHEN TG_OP = 'DELETE' THEN OLD ELSE NEW END;
  END IF;
  RAISE EXCEPTION 'IMMUTABLE: % on % is refused; usage rows are only ever added to', TG_OP, TG_TABLE_NAME
    USING ERRCODE = 'restrict_violation';
END $$;
CREATE OR REPLACE FUNCTION feedback_refuse_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP IN ('UPDATE', 'DELETE') AND erasing_this(to_jsonb(OLD) ->> 'firm_id') THEN
    RETURN CASE WHEN TG_OP = 'DELETE' THEN OLD ELSE NEW END;
  END IF;
  RAISE EXCEPTION 'IMMUTABLE: % on % is refused; feedback items are only ever added to', TG_OP, TG_TABLE_NAME
    USING ERRCODE = 'restrict_violation';
END $$;
CREATE OR REPLACE FUNCTION door_import_refuse_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP IN ('UPDATE', 'DELETE') AND erasing_this(to_jsonb(OLD) ->> 'firm_id') THEN
    RETURN CASE WHEN TG_OP = 'DELETE' THEN OLD ELSE NEW END;
  END IF;
  RAISE EXCEPTION 'IMMUTABLE: % on % is refused; imports are only ever added to', TG_OP, TG_TABLE_NAME USING ERRCODE = 'restrict_violation';
END $$;
CREATE OR REPLACE FUNCTION api_key_refuse_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP IN ('UPDATE', 'DELETE') AND erasing_this(to_jsonb(OLD) ->> 'firm_id') THEN
    RETURN CASE WHEN TG_OP = 'DELETE' THEN OLD ELSE NEW END;
  END IF;
  RAISE EXCEPTION 'IMMUTABLE: % on % is refused; keys are only ever added to', TG_OP, TG_TABLE_NAME USING ERRCODE = 'restrict_violation';
END $$;
CREATE OR REPLACE FUNCTION auth_keep_firm() RETURNS trigger
  LANGUAGE plpgsql SET search_path = public, pg_temp AS $$
BEGIN
  -- Only inside deletion_sign_in, which sets app.erasing_sign_in for one statement and runs as the tables' owner.
  IF current_setting('app.erasing_sign_in', true) = OLD.id AND firm_run_open(OLD.id) THEN
    RETURN OLD;
  END IF;
  RAISE EXCEPTION 'A firm is deleted only by its deletion run (scripts/delete-company.ts), never here.';
END $$;

-- ----- The Worker's part: what lives in Cloudflare (stored files, the firm's objects, its Workflows) -----
-- It finds the runs waiting for that part, and records each store it cleared. Two functions, nothing else.
CREATE FUNCTION deletion_cloud_waiting() RETURNS TABLE (run_id uuid, firm_id text, stage text, conversation text, workflow_ids text[])
  LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE r record;
BEGIN
  FOR r IN SELECT d.run_id, d.firm_id, d.stage, d.conversation FROM deletion_runs d
           WHERE NOT EXISTS (SELECT 1 FROM deletion_steps s WHERE s.run_id = d.run_id AND s.store = 'cloud')
           -- Runs that failed least go first, so a run that keeps failing cannot hold up the others.
           ORDER BY (SELECT count(*) FROM deletion_steps s WHERE s.run_id = d.run_id AND s.action = 'could_not'), d.asked_at LIMIT 5
  LOOP
    PERFORM set_config('app.erasing', r.firm_id, true);
    run_id := r.run_id; firm_id := r.firm_id; stage := r.stage; conversation := r.conversation;
    workflow_ids := CASE WHEN r.stage = 'conversation' THEN '{}'::text[]
                    ELSE ARRAY(SELECT m.workflow_id FROM matters m WHERE m.firm_id = r.firm_id AND m.workflow_id IS NOT NULL) END;
    RETURN NEXT;
  END LOOP;
  PERFORM set_config('app.erasing', '', true);
END $$;
CREATE FUNCTION deletion_cloud_done(p_run uuid, p_store text, p_action text, p_before bigint, p_after bigint, p_note text) RETURNS void
  LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE f text;
BEGIN
  IF p_store NOT LIKE 'cloud%' THEN
    RAISE EXCEPTION 'NOT_CLOUD: the Worker records only what it cleared in Cloudflare' USING ERRCODE = 'insufficient_privilege';
  END IF;
  SELECT d.firm_id INTO f FROM deletion_runs d WHERE d.run_id = p_run;
  IF f IS NULL THEN RAISE EXCEPTION 'NO_RUN: no deletion run %', p_run; END IF;
  PERFORM set_config('app.erasing', f, true);
  INSERT INTO deletion_steps (run_id, firm_id, store, action, before_count, after_count, note)
    VALUES (p_run, f, p_store, p_action, p_before, p_after, p_note) ON CONFLICT (run_id, store) DO NOTHING;
  PERFORM set_config('app.erasing', '', true);
END $$;
REVOKE ALL ON FUNCTION deletion_cloud_waiting(), deletion_cloud_done(uuid, text, text, bigint, bigint, text) FROM PUBLIC;
GRANT CREATE ON SCHEMA public TO firm_eraser;
ALTER FUNCTION deletion_cloud_waiting() OWNER TO firm_eraser;
ALTER FUNCTION deletion_cloud_done(uuid, text, text, bigint, bigint, text) OWNER TO firm_eraser;
REVOKE CREATE ON SCHEMA public FROM firm_eraser;
GRANT EXECUTE ON FUNCTION deletion_cloud_waiting(), deletion_cloud_done(uuid, text, text, bigint, bigint, text) TO ledger_app;

-- Assumed by Claude (22 December 2026):
-- - The lineage is kept for good: it holds the firm's ID, store names, counts and times, and no client's data.
-- - A firm's people's names and email addresses are kept with the approval proof (who approved and signed), with no
--   way to sign in, and deleted in the proof stage unless the person belongs to another firm too.
-- - (Codex round 1) The founder's owner login on Neon owns the sign-in tables, so deletion_sign_in, made by that
--   login, can delete their rows; checked on staging's branch before production.
-- - firm_leaving answers yes or no for any firm named; the Worker could learn that a firm it already knows the ID of is
--   leaving, nothing more.
-- - The Worker's two functions let it read which firms are leaving and their Workflow IDs, and record a Cloudflare
--   store as cleared. Recording one falsely would leave a store undeleted; the script checks those stores itself
--   where it can (R2 and the objects through the Worker's own report), and deletion.md says what it can't check.
