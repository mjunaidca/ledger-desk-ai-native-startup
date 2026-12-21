-- Step 29: company keys for the public API (docs/platform-policy.md section 5). Run after the door's records and roles
-- as a list (src/db/dev-setup.ts PARTS), in one transaction.
--
--   door_api_keys         one row per key: its firm, name, scope and hash. The key itself is never here.
--   door_api_key_clients  the clients a key is for. The database refuses a client of another firm.
--   door_api_key_ends     one row when a key is cancelled. A key is never changed or deleted, so the record stays.
--
-- - A call arrives with only a key, before we know its firm. So one lookup crosses firms: api_key_by_hash, which runs as
--   api_key_finder, a role that cannot log in and can read only these three tables. It answers for one exact hash.
-- - Everything else sits behind the firm wall. The Worker's role may not read a hash back.
-- - Only a human owner of the firm may add or cancel a key; a trigger checks the firm's own members.

DO $$ BEGIN
  BEGIN
    CREATE ROLE api_key_finder NOLOGIN NOBYPASSRLS;
  EXCEPTION WHEN duplicate_object OR unique_violation THEN NULL;
  END;
  IF NOT pg_has_role(current_user, 'api_key_finder', 'SET') THEN
    EXECUTE format('GRANT api_key_finder TO %I WITH SET TRUE', current_user);
  END IF;
END $$;

CREATE TABLE door_api_keys (
  firm_id  text NOT NULL REFERENCES door_firms (firm_id),
  key_id   uuid NOT NULL,
  name     text NOT NULL CHECK (length(name) BETWEEN 1 AND 80),
  key_hash text NOT NULL UNIQUE CHECK (key_hash ~ '^[0-9a-f]{64}$'),
  scope    text NOT NULL CHECK (scope IN ('viewer', 'preparer')),
  made_by  text NOT NULL,
  made_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (firm_id, key_id)
);
CREATE TABLE door_api_key_clients (
  firm_id   text NOT NULL,
  key_id    uuid NOT NULL,
  client_id text NOT NULL,
  PRIMARY KEY (firm_id, key_id, client_id),
  FOREIGN KEY (firm_id, key_id) REFERENCES door_api_keys (firm_id, key_id),
  FOREIGN KEY (firm_id, client_id) REFERENCES door_clients (firm_id, client_id)
);
CREATE TABLE door_api_key_ends (
  firm_id  text NOT NULL,
  key_id   uuid NOT NULL,
  made_by  text NOT NULL,
  ended_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (firm_id, key_id),
  FOREIGN KEY (firm_id, key_id) REFERENCES door_api_keys (firm_id, key_id)
);

CREATE FUNCTION api_key_by_owner() RETURNS trigger LANGUAGE plpgsql SET search_path = public, pg_temp AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM door_members m WHERE m.firm_id = NEW.firm_id AND m.user_id = NEW.made_by AND m.kind = 'human' AND m.roles @> ARRAY['owner']) THEN
    RAISE EXCEPTION 'KEY_NOT_ALLOWED: only an owner of the firm adds or cancels a key' USING ERRCODE = 'insufficient_privilege';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER door_api_keys_by_owner BEFORE INSERT ON door_api_keys FOR EACH ROW EXECUTE FUNCTION api_key_by_owner();
CREATE TRIGGER door_api_key_ends_by_owner BEFORE INSERT ON door_api_key_ends FOR EACH ROW EXECUTE FUNCTION api_key_by_owner();

-- A key's clients are set as the key is made, in the same transaction, and never after: a wider key is a new key.
CREATE FUNCTION api_key_clients_with_key() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM door_api_keys k WHERE k.firm_id = NEW.firm_id AND k.key_id = NEW.key_id AND k.xmin = pg_current_xact_id()::xid) THEN
    RAISE EXCEPTION 'KEY_FIXED: a key''s clients are set when it is made and never added to later' USING ERRCODE = 'insufficient_privilege';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER door_api_key_clients_with_key BEFORE INSERT ON door_api_key_clients FOR EACH ROW EXECUTE FUNCTION api_key_clients_with_key();

CREATE FUNCTION api_key_refuse_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'IMMUTABLE: % on % is refused; keys are only ever added to', TG_OP, TG_TABLE_NAME USING ERRCODE = 'restrict_violation';
END $$;

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['door_api_keys', 'door_api_key_clients', 'door_api_key_ends'] LOOP
    EXECUTE format('CREATE TRIGGER %I BEFORE UPDATE OR DELETE ON %I FOR EACH ROW EXECUTE FUNCTION api_key_refuse_change()', t || '_no_change', t);
    EXECUTE format('CREATE TRIGGER %I BEFORE TRUNCATE ON %I FOR EACH STATEMENT EXECUTE FUNCTION api_key_refuse_change()', t || '_no_truncate', t);
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', t);
    EXECUTE format($p$CREATE POLICY firm_wall ON %I TO ledger_app
      USING (firm_id = current_setting('app.firm_id', true))
      WITH CHECK (firm_id = current_setting('app.firm_id', true))$p$, t);
    EXECUTE format('CREATE POLICY finder_reads ON %I FOR SELECT TO api_key_finder USING (true)', t);
    EXECUTE format('GRANT SELECT ON %I TO api_key_finder', t);
    EXECUTE format('GRANT INSERT ON %I TO ledger_app', t);
  END LOOP;
END $$;
GRANT SELECT (firm_id, key_id, name, scope, made_by, made_at) ON door_api_keys TO ledger_app;
GRANT SELECT ON door_api_key_clients, door_api_key_ends TO ledger_app;

CREATE FUNCTION api_key_by_hash(p_hash text) RETURNS TABLE (firm_id text, key_id uuid, name text, scope text, client_ids text[], ended boolean)
  LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog, pg_temp AS $$
  SELECT k.firm_id, k.key_id, k.name, k.scope,
         ARRAY(SELECT c.client_id FROM public.door_api_key_clients c WHERE c.firm_id = k.firm_id AND c.key_id = k.key_id ORDER BY 1),
         EXISTS (SELECT 1 FROM public.door_api_key_ends e WHERE e.firm_id = k.firm_id AND e.key_id = k.key_id)
    FROM public.door_api_keys k WHERE k.key_hash = p_hash
$$;
REVOKE ALL ON FUNCTION api_key_by_hash(text) FROM PUBLIC;
GRANT CREATE ON SCHEMA public TO api_key_finder;
ALTER FUNCTION api_key_by_hash(text) OWNER TO api_key_finder;
ALTER FUNCTION api_key_clients_with_key() OWNER TO api_key_finder;
REVOKE CREATE ON SCHEMA public FROM api_key_finder;
-- The last statement is the part's marker (src/db/dev-setup.ts).
SET LOCAL ROLE api_key_finder;
GRANT EXECUTE ON FUNCTION api_key_by_hash(text) TO ledger_app;
RESET ROLE;

-- Assumed by Claude:
-- - A key goes on working after the owner who made it leaves; another owner sees it in the list and cancels it.
