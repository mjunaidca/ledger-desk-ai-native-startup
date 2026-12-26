-- Step 47: the sandbox, one made-up firm a prospect can walk into without an account. Off until the founder turns it on.
--
-- It resets by being replaced. Posted entries, decisions and logs are only ever added to here, so nothing in a firm can
-- be wiped back. Instead each night's run makes a new firm, sandbox-<UTC date>, with the two made-up sample clients, and
-- deletes yesterday's visitors. No guard on any other firm's records is loosened for it.
--
-- What keeps it apart, kept by the database whatever the code does:
-- - a firm named sandbox-... is made only by sandbox_reset(), and is the only place a visitor can be;
-- - a visitor is a viewer (reads, and writes nothing), in the sandbox of the day they came, and in no other firm;
-- - nobody else can be put in a sandbox, and nobody can be invited to one;
-- - a visitor has no password, passkey or other sign-in, and their made-up name cannot be changed to typed words, so
--   nothing one prospect types reaches another.

DO $$ BEGIN
  BEGIN
    CREATE ROLE sandbox_keeper NOLOGIN NOBYPASSRLS;
  EXCEPTION WHEN duplicate_object OR unique_violation THEN NULL;
  END;
  IF NOT pg_has_role(current_user, 'sandbox_keeper', 'SET') THEN
    EXECUTE format('GRANT sandbox_keeper TO %I WITH SET TRUE', current_user);
  END IF;
END $$;

-- One row. The founder turns it on as the database's owner: UPDATE sandbox_switch SET open = true;
CREATE TABLE sandbox_switch (
  one  boolean PRIMARY KEY DEFAULT true CHECK (one),
  open boolean NOT NULL DEFAULT false,
  -- The sandbox whose balances are all checked: the only one that takes visitors. And when a run began checking the newest.
  ready          text,
  checking_since timestamptz
);
INSERT INTO sandbox_switch DEFAULT VALUES;
REVOKE ALL ON sandbox_switch FROM PUBLIC, ledger_app, ledger_auth;
GRANT SELECT, UPDATE (ready, checking_since) ON sandbox_switch TO sandbox_keeper;

-- Whether a visitor is still welcome: the switch is on, and their sandbox is under 27 hours old, the same limit as the
-- door's (src/sandbox/enter.ts). Asked each time the product reads who they are, so turning the switch off shuts every
-- visit at once, and a night that failed leaves none open.
CREATE FUNCTION sandbox_welcomes(p_user text) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog, pg_temp AS $$
  SELECT s.open AND EXISTS (SELECT 1 FROM public."organization" o WHERE o.id = 'sandbox-' || substr(p_user, 9, 10) AND o."createdAt" > now() - interval '27 hours') FROM public.sandbox_switch s
$$;
CREATE POLICY sandbox_visit_over ON door_members AS RESTRICTIVE FOR SELECT TO ledger_app USING (user_id NOT LIKE 'visitor-%' OR sandbox_welcomes(user_id));

GRANT SELECT, INSERT, DELETE ON "user" TO sandbox_keeper;
GRANT SELECT, INSERT ON "organization", "member" TO sandbox_keeper;
GRANT SELECT ON door_clients TO sandbox_keeper;
GRANT SELECT, INSERT ON door_assignments TO sandbox_keeper;
GRANT EXECUTE ON FUNCTION add_sample_client_named(text, text, jsonb, jsonb) TO sandbox_keeper;

/* Each scheduled run, by the Worker; the first of the day makes it. It names no firm and no day: both come from the database's own clock. All or nothing, so a
   night that fails leaves the last sandbox as it was, and the door to it shuts by itself (src/sandbox/enter.ts). */
CREATE FUNCTION sandbox_reset(p_first jsonb, p_first_settings jsonb, p_second jsonb, p_second_settings jsonb) RETURNS text
  LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
  today text := 'sandbox-' || to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD');
  host constant text := 'sandbox-host';
BEGIN
  -- Two runs at the same moment: the second waits, then finds today's firm there.
  PERFORM pg_advisory_xact_lock(hashtext('sandbox_reset'));
  -- Their sessions, connections and place in the firm go with them.
  DELETE FROM "user" WHERE id LIKE 'visitor-%' AND id NOT LIKE 'visitor-' || right(today, 10) || '-%';
  IF NOT (SELECT s.open FROM sandbox_switch s) THEN
    DELETE FROM "user" WHERE id LIKE 'visitor-%';
    RETURN 'off';
  END IF;
  IF EXISTS (SELECT 1 FROM "organization" WHERE id = today) THEN RETURN 'there'; END IF;
  -- The firm's owner on paper: no password and no passkey, so nobody can sign in as it.
  INSERT INTO "user" (id, name, email, "emailVerified") VALUES (host, 'Sandbox host', 'host@sandbox.invalid', false) ON CONFLICT DO NOTHING;
  INSERT INTO "organization" (id, name, slug, "createdAt") VALUES (today, 'Sandbox (made-up books, new every night)', today, now());
  INSERT INTO "member" (id, "organizationId", "userId", role, "createdAt") VALUES (today, today, host, 'owner', now());
  PERFORM set_config('app.firm_id', today, true);
  PERFORM add_sample_client_named(host, 'mock_sample', p_first, p_first_settings);
  PERFORM add_sample_client_named(host, 'mock_sample_2', p_second, p_second_settings);
  RETURN 'made';
END $$;
REVOKE ALL ON FUNCTION sandbox_reset(jsonb, jsonb, jsonb, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION sandbox_reset(jsonb, jsonb, jsonb, jsonb) TO ledger_app;

-- Turning the switch on starts empty: a visit that was shut does not come back with it.
CREATE FUNCTION sandbox_starts_empty() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  DELETE FROM "user" WHERE id LIKE 'visitor-%';
  RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION sandbox_starts_empty() FROM PUBLIC;
CREATE TRIGGER sandbox_starts_empty AFTER UPDATE ON sandbox_switch FOR EACH ROW WHEN (NEW.open AND NOT OLD.open) EXECUTE FUNCTION sandbox_starts_empty();

-- Checking the newest sandbox's balances is one run's work. The first to ask gets the firm's ID; any other gets nothing,
-- until it is done, or until ten minutes have passed and the first is taken to have died.
CREATE FUNCTION sandbox_to_check() RETURNS text LANGUAGE sql VOLATILE SECURITY DEFINER SET search_path = public, pg_temp AS $$
  UPDATE sandbox_switch s SET checking_since = now() FROM "organization" o
    WHERE o.id = 'sandbox-' || to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD') AND s.open AND s.ready IS DISTINCT FROM o.id
      AND (s.checking_since IS NULL OR s.checking_since < now() - interval '10 minutes')
    RETURNING o.id
$$;
-- And its end: done, so the sandbox opens; or not, so the next run may try at once.
CREATE FUNCTION sandbox_checked(p_firm text, p_done boolean) RETURNS void LANGUAGE sql VOLATILE SECURITY DEFINER SET search_path = public, pg_temp AS $$
  UPDATE sandbox_switch s SET checking_since = NULL, ready = CASE WHEN p_done THEN p_firm ELSE s.ready END
$$;
CREATE FUNCTION sandbox_is_ready(p_firm text) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog, pg_temp AS $$
  SELECT s.ready IS NOT DISTINCT FROM p_firm FROM public.sandbox_switch s
$$;
REVOKE ALL ON FUNCTION sandbox_to_check(), sandbox_checked(text, boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION sandbox_to_check(), sandbox_checked(text, boolean) TO ledger_app;

-- The walls. These run as whoever writes, so current_user is sandbox_keeper only inside sandbox_reset().
CREATE FUNCTION sandbox_firm_wall() RETURNS trigger LANGUAGE plpgsql SET search_path = public, pg_temp AS $$
BEGIN
  -- The slug too: somebody else's firm holding tonight's would stop the reset.
  IF (NEW.id LIKE 'sandbox-%' OR lower(NEW.slug) ~ '^sandbox-[0-9]') AND current_user <> 'sandbox_keeper' THEN
    RAISE EXCEPTION 'SANDBOX: a sandbox is made by its nightly reset only' USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER sandbox_firm_wall BEFORE INSERT OR UPDATE OF id, slug ON "organization" FOR EACH ROW EXECUTE FUNCTION sandbox_firm_wall();

-- On the door's own copy of the members, which auth_copy_member writes in the same transaction as sign-in's: refused
-- here, sign-in's change is undone with it. Roles are read only there (npm run check:architecture, B5).
CREATE FUNCTION sandbox_member_wall() RETURNS trigger LANGUAGE plpgsql SET search_path = public, pg_temp AS $$
DECLARE box boolean := NEW.firm_id LIKE 'sandbox-%';
BEGIN
  -- A new visitor waits for a reset that is running, then must fit what it left: the switch on, and the newest sandbox, checked.
  IF box AND TG_OP = 'INSERT' AND NEW.user_id LIKE 'visitor-%' THEN
    PERFORM pg_advisory_xact_lock_shared(hashtext('sandbox_reset'));
    IF NOT sandbox_welcomes(NEW.user_id) OR NOT sandbox_is_ready(NEW.firm_id) OR EXISTS (SELECT 1 FROM "organization" o WHERE o.id LIKE 'sandbox-%' AND o.id > NEW.firm_id) THEN
      RAISE EXCEPTION 'SANDBOX_OFF: nobody is let in now' USING ERRCODE = 'check_violation';
    END IF;
  END IF;
  IF NOT box AND NEW.user_id NOT LIKE 'visitor-%' AND NEW.user_id <> 'sandbox-host' THEN RETURN NEW; END IF;
  IF box AND ((NEW.user_id = 'sandbox-host' AND NEW.kind = 'human' AND NEW.roles = ARRAY['owner'])
     OR (NEW.user_id IN ('ai-mock_sample', 'ai-mock_sample_2') AND NEW.kind = 'ai')
     OR (NEW.user_id LIKE 'visitor-' || substr(NEW.firm_id, 9) || '-%' AND NEW.kind = 'human' AND NEW.roles = ARRAY['viewer'])) THEN RETURN NEW; END IF;
  RAISE EXCEPTION 'SANDBOX: a visitor is a viewer in the sandbox of their day, and nobody else is in one' USING ERRCODE = 'check_violation';
END $$;
CREATE TRIGGER sandbox_member_wall BEFORE INSERT OR UPDATE ON door_members FOR EACH ROW EXECUTE FUNCTION sandbox_member_wall();

CREATE FUNCTION sandbox_no_way_in() RETURNS trigger LANGUAGE plpgsql SET search_path = public, pg_temp AS $$
BEGIN
  IF TG_TABLE_NAME = 'invitation' THEN
    IF NEW."organizationId" NOT LIKE 'sandbox-%' THEN RETURN NEW; END IF;
  ELSIF NEW."userId" NOT LIKE 'visitor-%' AND NEW."userId" <> 'sandbox-host' THEN RETURN NEW;
  END IF;
  RAISE EXCEPTION 'SANDBOX: a visitor has no sign-in of their own, and nobody is invited to a sandbox' USING ERRCODE = 'check_violation';
END $$;
CREATE TRIGGER sandbox_no_way_in BEFORE INSERT OR UPDATE ON "account" FOR EACH ROW EXECUTE FUNCTION sandbox_no_way_in();
CREATE TRIGGER sandbox_no_way_in BEFORE INSERT OR UPDATE ON "passkey" FOR EACH ROW EXECUTE FUNCTION sandbox_no_way_in();
CREATE TRIGGER sandbox_no_way_in BEFORE INSERT OR UPDATE ON "invitation" FOR EACH ROW EXECUTE FUNCTION sandbox_no_way_in();

CREATE FUNCTION sandbox_same_name() RETURNS trigger LANGUAGE plpgsql SET search_path = public, pg_temp AS $$
BEGIN
  IF (OLD.id LIKE 'visitor-%' OR OLD.id = 'sandbox-host') AND (NEW.id, NEW.name, NEW.email, NEW.image) IS DISTINCT FROM (OLD.id, OLD.name, OLD.email, OLD.image) THEN
    RAISE EXCEPTION 'SANDBOX: a visitor''s name and email stay as they were made' USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER sandbox_same_name BEFORE UPDATE ON "user" FOR EACH ROW EXECUTE FUNCTION sandbox_same_name();

-- Nobody else's account may hold an address there: one named like the host's would stop the reset.
CREATE FUNCTION sandbox_own_mail() RETURNS trigger LANGUAGE plpgsql SET search_path = public, pg_temp AS $$
BEGIN
  IF lower(NEW.email) LIKE '%@sandbox.invalid' AND NEW.id NOT LIKE 'visitor-%' AND NEW.id <> 'sandbox-host' THEN
    RAISE EXCEPTION 'SANDBOX: that email is the sandbox''s own' USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER sandbox_own_mail BEFORE INSERT OR UPDATE OF email ON "user" FOR EACH ROW EXECUTE FUNCTION sandbox_own_mail();

-- A visitor sees both made-up clients.
CREATE FUNCTION sandbox_assign() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  INSERT INTO door_assignments (firm_id, user_id, client_id)
    SELECT c.firm_id, NEW.user_id, c.client_id FROM door_clients c WHERE c.firm_id = NEW.firm_id ON CONFLICT DO NOTHING;
  RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION sandbox_assign() FROM PUBLIC;
CREATE TRIGGER sandbox_assign AFTER INSERT ON door_members FOR EACH ROW WHEN (NEW.firm_id LIKE 'sandbox-%' AND NEW.user_id LIKE 'visitor-%') EXECUTE FUNCTION sandbox_assign();

-- The scheduled jobs (starting months, checks, bills, access lists) leave sandboxes alone: they spend nothing there.
GRANT CREATE ON SCHEMA public TO sandbox_keeper, firm_lister;
ALTER FUNCTION sandbox_reset(jsonb, jsonb, jsonb, jsonb) OWNER TO sandbox_keeper;
ALTER FUNCTION sandbox_assign() OWNER TO sandbox_keeper;
ALTER FUNCTION sandbox_welcomes(text) OWNER TO sandbox_keeper;
ALTER FUNCTION sandbox_starts_empty() OWNER TO sandbox_keeper;
ALTER FUNCTION sandbox_to_check() OWNER TO sandbox_keeper;
ALTER FUNCTION sandbox_checked(text, boolean) OWNER TO sandbox_keeper;
ALTER FUNCTION sandbox_is_ready(text) OWNER TO sandbox_keeper;
SET ROLE firm_lister;
CREATE OR REPLACE FUNCTION firms_for_schedule() RETURNS SETOF text
  LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog, pg_temp
  AS 'SELECT firm_id FROM public.door_firms WHERE firm_id NOT LIKE ''sandbox-%'' ORDER BY firm_id';
RESET ROLE;
REVOKE CREATE ON SCHEMA public FROM sandbox_keeper, firm_lister;

-- Assumed by Claude:
-- - Visitors read and write nothing. The founder may decide otherwise (venture/docs/enterprise/demo.md); only then would
--   the wall's one role change.
-- - Old sandbox firms stay in the database, with made-up rows only and nobody in them, until the founder deletes them
--   with scripts/delete-company.sh. One a night while the sandbox is on.
