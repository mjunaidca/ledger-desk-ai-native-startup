-- Step 33: three controls a firm asks about before it gives us a client's books.
--
--   activity_log                 who signed in, joined, left, changed role, looked at a client's documents. Only added to.
--   access_reviews               once a month, each firm's list of who can reach what, as it stood that day.
--   access_review_confirmations  the owner's yes to one list.
--   retention_runs               each run of the clean-up: how many rows went from where. Counts only.
--
-- - The log is not a second copy of the door's records. What the door decided stays in door_decisions, and the owner's
--   page reads both (activity_page).
-- - What sign-in's tables show is written by triggers, in the same transaction as the change, so no code path can
--   forget it, and a change that cannot be logged does not happen (the founder's fear b).
-- - Only the firm's owner reads it. The Worker has no right on these tables: it calls the functions below, and they
--   check the owner in the firm's own records.
-- - The clean-up runs as retention_cleaner. Its walls hold the time limits themselves, so on these tables it cannot
--   reach a row that has not expired, whatever its code says (the founder's fear d).
-- Run after every other part: it needs the deletion part's functions (src/db/dev-setup.ts PARTS).

DO $$
DECLARE r text;
BEGIN
  FOREACH r IN ARRAY ARRAY['activity_keeper', 'retention_cleaner'] LOOP
    BEGIN
      EXECUTE format('CREATE ROLE %I NOLOGIN NOBYPASSRLS', r);
    EXCEPTION WHEN duplicate_object OR unique_violation THEN NULL;
    END;
    IF NOT pg_has_role(current_user, r, 'SET') THEN
      EXECUTE format('GRANT %I TO %I WITH SET TRUE', r, current_user);
    END IF;
  END LOOP;
END $$;

CREATE SEQUENCE activity_seq;
CREATE TABLE activity_log (
  n         bigint PRIMARY KEY DEFAULT nextval('activity_seq'),
  firm_id   text NOT NULL,
  at        timestamptz NOT NULL DEFAULT clock_timestamp(),
  -- The person, by ID. Empty where sign-in's tables do not say who pressed: the ask_ row before it does.
  who       text,
  what      text NOT NULL CHECK (what IN (
    'entered', 'joined', 'left', 'roles_changed', 'invited', 'invitation_cancelled', 'passkey_added', 'passkey_removed', 'password_changed',
    'reviewer_confirmed', 'app_connected', 'app_disconnected', 'ask_change_role', 'ask_remove_member',
    'searched', 'opened_document', 'worker_changed', 'stopped', 'webhook_added', 'webhook_removed', 'access_confirmed')),
  client_id text,
  -- IDs, fingerprints and role names only: never a name, an email address, a question or a document's words.
  about     text CHECK (length(about) <= 200),
  detail    text CHECK (length(detail) <= 200)
);
CREATE INDEX activity_log_page ON activity_log (firm_id, at DESC);
CREATE INDEX door_decisions_page ON door_decisions (firm_id, written_at DESC);

CREATE TABLE access_reviews (
  firm_id text NOT NULL,
  month   text NOT NULL CHECK (month ~ '^\d{4}-\d{2}$'),
  made_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  -- Each person by ID: roles, clients, when they last worked in the firm, and how many AI apps are connected as them.
  people  jsonb NOT NULL,
  -- The firm's own software: each company key still working, by name, with the clients it reaches.
  keys    jsonb NOT NULL,
  PRIMARY KEY (firm_id, month)
);
CREATE TABLE access_review_confirmations (
  firm_id      text NOT NULL,
  month        text NOT NULL,
  confirmed_by text NOT NULL,
  confirmed_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (firm_id, month),
  FOREIGN KEY (firm_id, month) REFERENCES access_reviews (firm_id, month)
);
CREATE TABLE retention_runs (
  run_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ran_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  counts jsonb NOT NULL
);
REVOKE ALL ON activity_log, access_reviews, access_review_confirmations, retention_runs FROM PUBLIC, ledger_app;

-- ----- only ever added to: a row goes only when its firm leaves, or after seven years -----
CREATE FUNCTION controls_refuse_change() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE made timestamptz;
BEGIN
  IF TG_OP = 'DELETE' AND current_user = 'retention_cleaner' THEN
    made := coalesce(to_jsonb(OLD) ->> 'at', to_jsonb(OLD) ->> 'made_at', to_jsonb(OLD) ->> 'confirmed_at')::timestamptz;
    IF made < now() - interval '7 years' THEN RETURN OLD; END IF;
  ELSIF TG_OP IN ('UPDATE', 'DELETE') AND erasing_this(to_jsonb(OLD) ->> 'firm_id') THEN
    RETURN CASE WHEN TG_OP = 'DELETE' THEN OLD ELSE NEW END;
  END IF;
  RAISE EXCEPTION 'IMMUTABLE: % on % is refused; this record is only ever added to', TG_OP, TG_TABLE_NAME USING ERRCODE = 'restrict_violation';
END $$;

DO $$
DECLARE t text; aged text;
BEGIN
  FOREACH t IN ARRAY ARRAY['activity_log', 'access_reviews', 'access_review_confirmations'] LOOP
    aged := CASE t WHEN 'activity_log' THEN 'at' WHEN 'access_reviews' THEN 'made_at' ELSE 'confirmed_at' END;
    EXECUTE format('CREATE TRIGGER %I BEFORE UPDATE OR DELETE ON %I FOR EACH ROW EXECUTE FUNCTION controls_refuse_change()', t || '_no_change', t);
    EXECUTE format('CREATE TRIGGER %I BEFORE TRUNCATE ON %I FOR EACH STATEMENT EXECUTE FUNCTION controls_refuse_change()', t || '_no_truncate', t);
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', t);
    EXECUTE format($p$CREATE POLICY firm_wall ON %I TO activity_keeper
      USING (firm_id = current_setting('app.firm_id', true))
      WITH CHECK (firm_id = current_setting('app.firm_id', true))$p$, t);
    EXECUTE format('GRANT SELECT, INSERT ON %I TO activity_keeper', t);
    EXECUTE format($p$CREATE POLICY only_expired ON %I TO retention_cleaner USING (%I < now() - interval '7 years')$p$, t, aged);
    EXECUTE format('GRANT SELECT, DELETE ON %I TO retention_cleaner', t);
    -- As src/deletion/schema.sql does for every firm table: the eraser of one firm.
    EXECUTE format('CREATE POLICY firm_eraser_one_firm ON %I FOR ALL TO firm_eraser USING (erasing_this(firm_id)) WITH CHECK (erasing_this(firm_id))', t);
    EXECUTE format('GRANT SELECT, UPDATE, DELETE ON %I TO firm_eraser', t);
  END LOOP;
END $$;
GRANT USAGE ON SEQUENCE activity_seq TO activity_keeper;

-- What the keeper reads to answer an owner: the door's own records, behind the same firm wall.
GRANT SELECT ON door_decisions, door_members, door_assignments, door_api_key_ends TO activity_keeper;
GRANT SELECT (firm_id, key_id, name, scope, made_by, made_at) ON door_api_keys TO activity_keeper;
CREATE POLICY keeper_reads ON door_api_keys FOR SELECT TO activity_keeper USING (firm_id = current_setting('app.firm_id', true));
CREATE POLICY keeper_reads ON door_api_key_ends FOR SELECT TO activity_keeper USING (firm_id = current_setting('app.firm_id', true));
GRANT SELECT ON door_api_key_clients TO activity_keeper;
CREATE POLICY keeper_reads ON door_api_key_clients FOR SELECT TO activity_keeper USING (firm_id = current_setting('app.firm_id', true));
GRANT SELECT ON deletion_runs TO activity_keeper;
CREATE POLICY keeper_reads ON deletion_runs FOR SELECT TO activity_keeper USING (firm_id = current_setting('app.firm_id', true));
GRANT SELECT (id, "organizationId", "userId") ON "member" TO activity_keeper;
GRANT SELECT (id, email) ON "user" TO activity_keeper;
GRANT SELECT ("userId", "referenceId") ON "oauthConsent" TO activity_keeper;

-- ----- writing -----
-- One row in one firm's log. A firm that is leaving gets none: nothing new appears behind its deletion.
CREATE FUNCTION activity_add(p_firm text, p_who text, p_what text, p_client text, p_about text, p_detail text) RETURNS void
  LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  IF p_firm IS NULL OR firm_leaving(p_firm) THEN RETURN; END IF;
  PERFORM set_config('app.firm_id', p_firm, true);
  INSERT INTO activity_log (firm_id, who, what, client_id, about, detail) VALUES (p_firm, p_who, p_what, p_client, p_about, p_detail);
END $$;

-- What sign-in's tables show. A person's passkey or password matters to every firm they belong to.
CREATE FUNCTION activity_sign_in() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE f text; o jsonb := CASE WHEN TG_OP <> 'INSERT' THEN to_jsonb(OLD) END; r jsonb := CASE WHEN TG_OP <> 'DELETE' THEN to_jsonb(NEW) END;
BEGIN
  -- A firm's own deletion run has its own record (deletion_steps).
  IF nullif(current_setting('app.erasing_sign_in', true), '') IS NOT NULL THEN RETURN NULL; END IF;
  CASE TG_TABLE_NAME
    WHEN 'session' THEN
      IF r ->> 'activeOrganizationId' IS DISTINCT FROM o ->> 'activeOrganizationId' THEN
        PERFORM activity_add(r ->> 'activeOrganizationId', r ->> 'userId', 'entered', NULL, NULL, NULL);
      END IF;
    WHEN 'member' THEN
      IF TG_OP = 'INSERT' THEN PERFORM activity_add(r ->> 'organizationId', r ->> 'userId', 'joined', NULL, r ->> 'userId', r ->> 'role');
      ELSIF TG_OP = 'DELETE' THEN PERFORM activity_add(o ->> 'organizationId', NULL, 'left', NULL, o ->> 'userId', o ->> 'role');
      ELSIF r ->> 'role' IS DISTINCT FROM o ->> 'role' THEN PERFORM activity_add(r ->> 'organizationId', NULL, 'roles_changed', NULL, r ->> 'userId', (o ->> 'role') || ' -> ' || (r ->> 'role'));
      END IF;
    WHEN 'invitation' THEN
      IF TG_OP = 'INSERT' THEN PERFORM activity_add(r ->> 'organizationId', r ->> 'inviterId', 'invited', NULL, r ->> 'id', r ->> 'role');
      -- Sign-in's table does not say who cancelled it, so nobody is named.
      ELSIF r ->> 'status' = 'canceled' AND o ->> 'status' <> 'canceled' THEN PERFORM activity_add(r ->> 'organizationId', NULL, 'invitation_cancelled', NULL, r ->> 'id', r ->> 'role');
      END IF;
    WHEN 'reviewerCheck' THEN
      SELECT m."organizationId" INTO f FROM "member" m WHERE m.id = r ->> 'memberId';
      PERFORM activity_add(f, r ->> 'confirmedBy', 'reviewer_confirmed', NULL, r ->> 'userId', CASE WHEN r ->> 'confirmedBy' = r ->> 'userId' THEN 'confirmed themselves' END);
    WHEN 'oauthConsent' THEN
      PERFORM activity_add(coalesce(r, o) ->> 'referenceId', coalesce(r, o) ->> 'userId', CASE TG_OP WHEN 'INSERT' THEN 'app_connected' ELSE 'app_disconnected' END, NULL, left(coalesce(r, o) ->> 'clientId', 200), NULL);
    ELSE
      -- passkey and account: every firm of the person.
      IF TG_TABLE_NAME = 'account' AND r ->> 'password' IS NOT DISTINCT FROM o ->> 'password' THEN RETURN NULL; END IF;
      FOR f IN SELECT m."organizationId" FROM "member" m WHERE m."userId" = coalesce(r, o) ->> 'userId' LOOP
        PERFORM activity_add(f, coalesce(r, o) ->> 'userId', CASE WHEN TG_TABLE_NAME = 'account' THEN 'password_changed' WHEN TG_OP = 'INSERT' THEN 'passkey_added' ELSE 'passkey_removed' END, NULL, NULL, NULL);
      END LOOP;
  END CASE;
  RETURN NULL;
END $$;
CREATE TRIGGER activity_session AFTER INSERT OR UPDATE OF "activeOrganizationId" ON "session" FOR EACH ROW EXECUTE FUNCTION activity_sign_in();
CREATE TRIGGER activity_member AFTER INSERT OR UPDATE OR DELETE ON "member" FOR EACH ROW EXECUTE FUNCTION activity_sign_in();
CREATE TRIGGER activity_invitation AFTER INSERT OR UPDATE OF status ON "invitation" FOR EACH ROW EXECUTE FUNCTION activity_sign_in();
CREATE TRIGGER activity_reviewer AFTER INSERT OR UPDATE ON "reviewerCheck" FOR EACH ROW EXECUTE FUNCTION activity_sign_in();
CREATE TRIGGER activity_consent AFTER INSERT OR DELETE ON "oauthConsent" FOR EACH ROW EXECUTE FUNCTION activity_sign_in();
CREATE TRIGGER activity_passkey AFTER INSERT OR DELETE ON "passkey" FOR EACH ROW EXECUTE FUNCTION activity_sign_in();
CREATE TRIGGER activity_account AFTER UPDATE OF password ON "account" FOR EACH ROW EXECUTE FUNCTION activity_sign_in();

-- Who pressed, kept before sign-in changes a role or removes a person. Someone outside the firm is not noted: sign-in
-- refuses them, and a stranger must not be able to fill another firm's log.
CREATE FUNCTION activity_asked(p_firm text, p_who text, p_what text, p_member text) RETURNS void
  LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE them text;
BEGIN
  IF p_what NOT IN ('ask_change_role', 'ask_remove_member') THEN RAISE EXCEPTION 'ACTIVITY_KIND: sign-in does not write %', p_what USING ERRCODE = 'insufficient_privilege'; END IF;
  IF NOT EXISTS (SELECT 1 FROM "member" m WHERE m."organizationId" = p_firm AND m."userId" = p_who) THEN RETURN; END IF;
  -- Sign-in takes a membership's ID or the person's email address. Either way only their ID is kept.
  SELECT m."userId" INTO them FROM "member" m WHERE m."organizationId" = p_firm
    AND (m.id = p_member OR m."userId" IN (SELECT u.id FROM "user" u WHERE lower(u.email) = lower(p_member)));
  PERFORM activity_add(p_firm, p_who, p_what, NULL, them, NULL);
END $$;

-- What the Worker notes: looks at a client's documents, pausing or stopping the work, and addresses told of a ready month. The firm is the transaction's.
CREATE FUNCTION activity_note(p_who text, p_what text, p_client text, p_about text) RETURNS void
  LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE f text := nullif(current_setting('app.firm_id', true), '');
BEGIN
  IF p_what NOT IN ('searched', 'opened_document', 'worker_changed', 'stopped', 'webhook_added', 'webhook_removed') THEN RAISE EXCEPTION 'ACTIVITY_KIND: the Worker does not write %', p_what USING ERRCODE = 'insufficient_privilege'; END IF;
  IF f IS NULL OR NOT (EXISTS (SELECT 1 FROM door_members m WHERE m.firm_id = f AND m.user_id = p_who)
      OR EXISTS (SELECT 1 FROM door_api_keys k WHERE k.firm_id = f AND 'key:' || k.key_id::text = p_who)) THEN
    RAISE EXCEPTION 'ACTIVITY_WHO: nobody of this firm has that ID' USING ERRCODE = 'insufficient_privilege';
  END IF;
  PERFORM activity_add(f, p_who, p_what, p_client, p_about, NULL);
END $$;

-- ----- reading: the firm's owner only -----
CREATE FUNCTION controls_owner(p_who text) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
  SELECT EXISTS (SELECT 1 FROM door_members m WHERE m.firm_id = current_setting('app.firm_id', true) AND m.user_id = p_who AND m.kind = 'human' AND m.roles @> ARRAY['owner'])
     AND NOT firm_leaving(current_setting('app.firm_id', true))
$$;

-- One page, newest first: this log, the door's own decisions, company keys and deleted conversations. Older pages follow
-- from the last row's time and ID together, so rows of one instant are neither lost nor shown twice.
CREATE FUNCTION activity_page(p_who text, p_everything boolean, p_before_at timestamptz, p_before_id text, p_limit integer)
  RETURNS TABLE (id text, source text, at text, who text, what text, client_id text, about text, detail text)
  LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE f text := current_setting('app.firm_id', true);
BEGIN
  IF NOT controls_owner(p_who) THEN RAISE EXCEPTION 'OWNER_ONLY: only the firm''s owner reads this' USING ERRCODE = 'insufficient_privilege'; END IF;
  RETURN QUERY
  SELECT x.id, x.source, to_char(x.t AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"'), x.who, x.what, x.client_id, x.about, x.detail
  FROM (
    SELECT 'log:' || lpad(l.n::text, 19, '0') AS id, 'log' AS source, l.at AS t, l.who, l.what, l.client_id, l.about, l.detail FROM activity_log l WHERE l.firm_id = f
    UNION ALL
    SELECT 'door:' || lpad(d.n::text, 19, '0'), 'door', d.written_at, d.body ->> 'callerId', d.body ->> 'operation', d.client_id, NULL,
           CASE d.body ->> 'outcome' WHEN 'DENY' THEN 'refused: ' || coalesce(d.body ->> 'code', 'no reason kept') WHEN 'REQUIRE_APPROVAL' THEN 'waits for a person''s approval' END
      FROM door_decisions d WHERE d.firm_id = f
    UNION ALL
    SELECT 'key:' || k.key_id, 'key', k.made_at, k.made_by, 'key_made', NULL, k.name, k.scope FROM door_api_keys k WHERE k.firm_id = f
    UNION ALL
    SELECT 'keyend:' || e.key_id, 'key', e.ended_at, e.made_by, 'key_cancelled', NULL, (SELECT k.name FROM door_api_keys k WHERE k.firm_id = f AND k.key_id = e.key_id), NULL FROM door_api_key_ends e WHERE e.firm_id = f
    UNION ALL
    SELECT 'deletion:' || r.run_id, 'deletion', r.asked_at, NULL, 'conversation_deleted', NULL, NULL, 'by Ledger Desk' FROM deletion_runs r WHERE r.firm_id = f AND r.stage = 'conversation'
  ) x
  WHERE (p_before_at IS NULL OR (x.t, x.id) < (p_before_at, p_before_id))
    AND (p_everything OR (x.who IS NULL OR (x.who NOT LIKE 'system:%' AND NOT EXISTS (SELECT 1 FROM door_members m WHERE m.firm_id = f AND m.user_id = x.who AND m.kind = 'ai'))))
  ORDER BY x.t DESC, x.id DESC LIMIT least(greatest(p_limit, 1), 101);
END $$;

-- ----- the monthly access list -----
-- Makes this month's list for the transaction's firm. True the first time, false when it is there already.
CREATE FUNCTION access_review_make() RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE f text := nullif(current_setting('app.firm_id', true), ''); n integer;
BEGIN
  IF f IS NULL OR firm_leaving(f) THEN RETURN false; END IF;
  INSERT INTO access_reviews (firm_id, month, people, keys)
  SELECT f, to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM'),
    coalesce((SELECT jsonb_agg(jsonb_build_object('userId', m.user_id, 'roles', to_jsonb(m.roles),
        'clients', to_jsonb(ARRAY(SELECT a.client_id FROM door_assignments a WHERE a.firm_id = f AND a.user_id = m.user_id ORDER BY 1)),
        'lastSeen', (SELECT to_char(max(l.at) AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') FROM activity_log l WHERE l.firm_id = f AND l.who = m.user_id AND l.what = 'entered'),
        'apps', (SELECT count(*) FROM "oauthConsent" c WHERE c."referenceId" = f AND c."userId" = m.user_id)) ORDER BY m.user_id)
      FROM door_members m WHERE m.firm_id = f AND m.kind = 'human'), '[]'::jsonb),
    coalesce((SELECT jsonb_agg(jsonb_build_object('name', k.name, 'scope', k.scope, 'madeBy', k.made_by,
        'clients', to_jsonb(ARRAY(SELECT c.client_id FROM door_api_key_clients c WHERE c.firm_id = f AND c.key_id = k.key_id ORDER BY 1))) ORDER BY k.made_at)
      FROM door_api_keys k WHERE k.firm_id = f AND NOT EXISTS (SELECT 1 FROM door_api_key_ends e WHERE e.firm_id = f AND e.key_id = k.key_id)), '[]'::jsonb)
  ON CONFLICT DO NOTHING;
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n = 1;
END $$;

CREATE FUNCTION access_review_latest(p_who text) RETURNS TABLE (month text, made_at text, people jsonb, keys jsonb, confirmed_by text, confirmed_at text)
  LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  IF NOT controls_owner(p_who) THEN RAISE EXCEPTION 'OWNER_ONLY: only the firm''s owner reads this' USING ERRCODE = 'insufficient_privilege'; END IF;
  RETURN QUERY SELECT r.month, to_char(r.made_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'), r.people, r.keys, c.confirmed_by, to_char(c.confirmed_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"')
    FROM access_reviews r LEFT JOIN access_review_confirmations c ON c.firm_id = r.firm_id AND c.month = r.month
    WHERE r.firm_id = current_setting('app.firm_id', true) ORDER BY r.month DESC LIMIT 1;
END $$;

CREATE FUNCTION access_review_confirm(p_who text, p_month text) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE f text := current_setting('app.firm_id', true); n integer;
BEGIN
  IF NOT controls_owner(p_who) THEN RETURN 'not_owner'; END IF;
  -- The newest list only, within 35 days: a late yes would be younger than its list, and stop the clean-up of both.
  IF NOT EXISTS (SELECT 1 FROM access_reviews r WHERE r.firm_id = f AND r.month = p_month AND r.made_at > now() - interval '35 days'
      AND NOT EXISTS (SELECT 1 FROM access_reviews n WHERE n.firm_id = f AND n.month > r.month)) THEN RETURN 'no_list'; END IF;
  INSERT INTO access_review_confirmations (firm_id, month, confirmed_by) VALUES (f, p_month, p_who) ON CONFLICT DO NOTHING;
  GET DIAGNOSTICS n = ROW_COUNT;
  IF n = 0 THEN RETURN 'already'; END IF;
  PERFORM activity_add(f, p_who, 'access_confirmed', NULL, p_month, NULL);
  RETURN 'confirmed';
END $$;

-- ----- the clean-up -----
-- The limits, in one place with docs/retention.md. The three channel tables carry theirs in the cleaner's own walls too.
CREATE POLICY only_expired ON channel_codes TO retention_cleaner USING (expires_at < (extract(epoch FROM now() - interval '1 day') * 1000)::bigint);
CREATE POLICY only_expired ON channel_messages TO retention_cleaner USING (at < now() - interval '30 days');
CREATE POLICY only_expired ON channel_misses TO retention_cleaner USING (at < (extract(epoch FROM now() - interval '30 days') * 1000)::bigint);
GRANT SELECT, DELETE ON channel_codes, channel_messages, channel_misses, "verification", "session", "rateLimit", "invitation", "oauthAccessToken", "oauthRefreshToken", "oauthClientAssertion" TO retention_cleaner;
GRANT INSERT ON retention_runs TO retention_cleaner;

CREATE FUNCTION retention_run() RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE c jsonb := '{}'; n bigint;
BEGIN
  DELETE FROM channel_codes; GET DIAGNOSTICS n = ROW_COUNT; c := c || jsonb_build_object('channel_codes', n);
  DELETE FROM channel_messages; GET DIAGNOSTICS n = ROW_COUNT; c := c || jsonb_build_object('channel_messages', n);
  DELETE FROM channel_misses; GET DIAGNOSTICS n = ROW_COUNT; c := c || jsonb_build_object('channel_misses', n);
  DELETE FROM "verification" WHERE "expiresAt" < now() - interval '7 days'; GET DIAGNOSTICS n = ROW_COUNT; c := c || jsonb_build_object('verification', n);
  DELETE FROM "rateLimit" WHERE "lastRequest" < (extract(epoch FROM now() - interval '1 day') * 1000)::bigint; GET DIAGNOSTICS n = ROW_COUNT; c := c || jsonb_build_object('rateLimit', n);
  DELETE FROM "invitation" WHERE "expiresAt" < now() - interval '30 days'; GET DIAGNOSTICS n = ROW_COUNT; c := c || jsonb_build_object('invitation', n);
  DELETE FROM "oauthClientAssertion" WHERE "expiresAt" < now() - interval '7 days'; GET DIAGNOSTICS n = ROW_COUNT; c := c || jsonb_build_object('oauthClientAssertion', n);
  DELETE FROM "oauthAccessToken" WHERE "expiresAt" < now() - interval '7 days'; GET DIAGNOSTICS n = ROW_COUNT; c := c || jsonb_build_object('oauthAccessToken', n);
  -- Deleting a refresh token deletes its access tokens with it, uncounted, so it waits until none is left.
  DELETE FROM "oauthRefreshToken" r WHERE r."expiresAt" < now() - interval '30 days' AND NOT EXISTS (SELECT 1 FROM "oauthAccessToken" t WHERE t."refreshId" = r.id); GET DIAGNOSTICS n = ROW_COUNT; c := c || jsonb_build_object('oauthRefreshToken', n);
  -- An AI app's connection may outlive the session it was made in, so a session a token still names stays.
  DELETE FROM "session" s WHERE s."expiresAt" < now() - interval '7 days'
    AND NOT EXISTS (SELECT 1 FROM "oauthRefreshToken" t WHERE t."sessionId" = s.id) AND NOT EXISTS (SELECT 1 FROM "oauthAccessToken" t WHERE t."sessionId" = s.id);
  GET DIAGNOSTICS n = ROW_COUNT; c := c || jsonb_build_object('session', n);
  DELETE FROM access_review_confirmations; GET DIAGNOSTICS n = ROW_COUNT; c := c || jsonb_build_object('access_review_confirmations', n);
  DELETE FROM access_reviews r WHERE NOT EXISTS (SELECT 1 FROM access_review_confirmations x WHERE x.firm_id = r.firm_id AND x.month = r.month) AND r.made_at < now() - interval '7 years 2 months';
  GET DIAGNOSTICS n = ROW_COUNT; c := c || jsonb_build_object('access_reviews', n);
  DELETE FROM activity_log; GET DIAGNOSTICS n = ROW_COUNT; c := c || jsonb_build_object('activity_log', n);
  INSERT INTO retention_runs (counts) VALUES (c);
  RETURN c;
END $$;

-- ----- who may call what -----
DO $$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['activity_add(text, text, text, text, text, text)', 'activity_sign_in()', 'activity_asked(text, text, text, text)', 'activity_note(text, text, text, text)', 'controls_owner(text)', 'activity_page(text, boolean, timestamptz, text, integer)', 'access_review_make()', 'access_review_latest(text)', 'access_review_confirm(text, text)', 'retention_run()'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC', f);
  END LOOP;
END $$;
GRANT EXECUTE ON FUNCTION activity_asked(text, text, text, text) TO ledger_auth;
GRANT EXECUTE ON FUNCTION activity_note(text, text, text, text), activity_page(text, boolean, timestamptz, text, integer), access_review_make(), access_review_latest(text), access_review_confirm(text, text) TO ledger_app;
GRANT EXECUTE ON FUNCTION retention_run() TO ledger_app;
GRANT CREATE ON SCHEMA public TO activity_keeper, retention_cleaner;
ALTER FUNCTION activity_add(text, text, text, text, text, text) OWNER TO activity_keeper;
ALTER FUNCTION activity_sign_in() OWNER TO activity_keeper;
ALTER FUNCTION activity_asked(text, text, text, text) OWNER TO activity_keeper;
ALTER FUNCTION activity_note(text, text, text, text) OWNER TO activity_keeper;
ALTER FUNCTION controls_owner(text) OWNER TO activity_keeper;
ALTER FUNCTION activity_page(text, boolean, timestamptz, text, integer) OWNER TO activity_keeper;
ALTER FUNCTION access_review_make() OWNER TO activity_keeper;
ALTER FUNCTION access_review_latest(text) OWNER TO activity_keeper;
ALTER FUNCTION access_review_confirm(text, text) OWNER TO activity_keeper;
ALTER FUNCTION retention_run() OWNER TO retention_cleaner;
-- The last statement is the part's marker (src/db/dev-setup.ts).
REVOKE CREATE ON SCHEMA public FROM activity_keeper, retention_cleaner;

-- Assumed by Claude:
-- - An expired access list can be confirmed for 35 days, because the next one comes within 31.
-- - A sign-in is told to a firm when the person starts working in it. A failed sign-in names no firm, so no firm's log has it.
-- - Seven years for this log is the founder's pick of 23 December 2026 ("c so its simple"). What happens to it when the
--   firm leaves follows step 30's promise until the founder says otherwise: it goes with the approval proof.
