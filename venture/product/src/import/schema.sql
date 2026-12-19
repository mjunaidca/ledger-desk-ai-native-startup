-- Step 26 (the founder's yes of 20 December 2026): bringing a client's month in, as one checked package.
-- "It goes through the governed door with its evidence (file fingerprint, who, when), never edits the database by
-- hand, and refuses the same file twice." The door checks the package (src/import/package.ts) and records its
-- decision first (src/dsor/door.ts); this one function then loads it, in the caller's one transaction:
--
--   door_imports       one row per package brought in: its fingerprint, the client and month, who, when, its files
--   door_import_files  one row per file of each package, so the same file is refused a second time
--
-- - The firm is the transaction's (app.firm_id) and the person is the transaction's (app.user_id), never arguments.
-- - Only a human owner, admin or preparer of that firm may bring a month in; the reviewer named must be a human
--   reviewer of the same firm. The client must be new to the firm: no client's books are ever overwritten.
-- - Who and when are the database's own (app.user_id and now()), written into the client's settings and the row.
-- - The same package, or any file already brought in (other than a chart, or a file with no rows), is refused; two
--   imports at the same moment meet the unique indexes, and one of them loads nothing.
-- - All or nothing: every row is written in the caller's transaction, and the ledger's own guards (each entry
--   balances, the month is open) are checked when it commits. A failure anywhere leaves nothing behind (risk e).
-- - It runs as import_maker, a role that cannot log in and cannot pass either wall. The Worker's role (ledger_app)
--   may read these two tables and call this function; it may never add to, change or delete a row in them.
--
-- Run after the door's records, the ledger and roles as a list (src/db/dev-setup.ts PARTS).

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'import_maker') THEN
    CREATE ROLE import_maker NOLOGIN NOBYPASSRLS;
  END IF;
  IF NOT pg_has_role(current_user, 'import_maker', 'SET') THEN
    EXECUTE format('GRANT import_maker TO %I WITH SET TRUE', current_user);
  END IF;
END $$;

CREATE TABLE door_imports (
  import_id      uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  firm_id        text NOT NULL DEFAULT current_setting('app.firm_id', true) CHECK (firm_id ~ '^[A-Za-z0-9_-]{1,64}$'),
  client_id      text NOT NULL CHECK (client_id ~ '^[a-z][a-z0-9_]{2,39}$'),
  month          text NOT NULL CHECK (month ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  package_sha256 text NOT NULL CHECK (package_sha256 ~ '^[0-9a-f]{64}$'),
  imported_by    text NOT NULL DEFAULT current_setting('app.user_id', true) CHECK (imported_by <> ''),
  imported_at    timestamptz NOT NULL DEFAULT now(),
  files          jsonb NOT NULL CHECK (jsonb_typeof(files) = 'array'),
  CONSTRAINT door_imports_package_once UNIQUE (firm_id, package_sha256),
  CONSTRAINT door_imports_month_once UNIQUE (firm_id, client_id, month)
);
CREATE TABLE door_import_files (
  firm_id    text NOT NULL DEFAULT current_setting('app.firm_id', true),
  import_id  uuid NOT NULL REFERENCES door_imports (import_id),
  sha256     text NOT NULL CHECK (sha256 ~ '^[0-9a-f]{64}$'),
  name       text NOT NULL CHECK (name ~ '^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$'),
  kind       text NOT NULL CHECK (kind IN ('chart', 'opening', 'trial_balance', 'ledger', 'receivables', 'payables', 'statements', 'document')),
  repeatable boolean NOT NULL,
  PRIMARY KEY (import_id, sha256)
);
-- The same file, brought in a second time by the same firm, is refused here too.
CREATE UNIQUE INDEX door_import_files_once ON door_import_files (firm_id, sha256) WHERE NOT repeatable;

-- ----- the who and the when are the database's, and the rows are never changed -----

CREATE FUNCTION door_import_made_here() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.import_id := gen_random_uuid();
  NEW.imported_at := now();
  NEW.imported_by := current_setting('app.user_id', true);
  NEW.firm_id := current_setting('app.firm_id', true);
  RETURN NEW;
END $$;
CREATE TRIGGER door_imports_made_here BEFORE INSERT ON door_imports FOR EACH ROW EXECUTE FUNCTION door_import_made_here();

CREATE FUNCTION door_import_refuse_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'IMMUTABLE: % on % is refused; imports are only ever added to', TG_OP, TG_TABLE_NAME USING ERRCODE = 'restrict_violation';
END $$;
CREATE TRIGGER door_imports_no_change BEFORE UPDATE OR DELETE ON door_imports FOR EACH ROW EXECUTE FUNCTION door_import_refuse_change();
CREATE TRIGGER door_imports_no_truncate BEFORE TRUNCATE ON door_imports FOR EACH STATEMENT EXECUTE FUNCTION door_import_refuse_change();
CREATE TRIGGER door_import_files_no_change BEFORE UPDATE OR DELETE ON door_import_files FOR EACH ROW EXECUTE FUNCTION door_import_refuse_change();
CREATE TRIGGER door_import_files_no_truncate BEFORE TRUNCATE ON door_import_files FOR EACH STATEMENT EXECUTE FUNCTION door_import_refuse_change();

-- ----- the wall, forced: a firm sees only its own imports -----

ALTER TABLE door_imports ENABLE ROW LEVEL SECURITY;
ALTER TABLE door_imports FORCE ROW LEVEL SECURITY;
ALTER TABLE door_import_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE door_import_files FORCE ROW LEVEL SECURITY;
CREATE POLICY door_imports_wall ON door_imports USING (firm_id = current_setting('app.firm_id', true)) WITH CHECK (firm_id = current_setting('app.firm_id', true));
CREATE POLICY door_import_files_wall ON door_import_files USING (firm_id = current_setting('app.firm_id', true)) WITH CHECK (firm_id = current_setting('app.firm_id', true));

GRANT SELECT ON door_imports, door_import_files TO ledger_app;
GRANT SELECT, INSERT ON door_imports, door_import_files TO import_maker;
GRANT SELECT, INSERT ON door_clients, door_members, door_assignments TO import_maker;
GRANT SELECT, INSERT ON ledger_accounts, ledger_periods, ledger_entries, ledger_lines, ledger_open_items TO import_maker;
GRANT UPDATE (status) ON ledger_periods TO import_maker;

CREATE FUNCTION import_client_month(p_client text, p_reviewer text, p_package jsonb, p_rows jsonb, p_settings jsonb) RETURNS text
  LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = pg_catalog, pg_temp AS $$
DECLARE
  firm   text := nullif(current_setting('app.firm_id', true), '');
  who    text := nullif(current_setting('app.user_id', true), '');
  v_month text := p_package->>'month';
  pkg    text := p_package->>'sha256';
  ai     text;
  v_roles text[];
  seen   text;
  imp    uuid;
  e      jsonb;
  l      jsonb;
  o      jsonb;
  a      jsonb;
  f      jsonb;
  id     uuid;
  n      int;
BEGIN
  IF firm IS NULL OR who IS NULL THEN
    RAISE EXCEPTION 'IMPORT_NO_FIRM: no firm or person is set for this request, so nothing was brought in' USING ERRCODE = 'insufficient_privilege';
  END IF;
  SELECT m.roles INTO v_roles FROM public.door_members m WHERE m.firm_id = firm AND m.user_id = who AND m.kind = 'human';
  IF v_roles IS NULL OR NOT v_roles && ARRAY['owner', 'admin', 'preparer'] THEN
    RAISE EXCEPTION 'IMPORT_NOT_ALLOWED: only the firm''s owner, an admin or a preparer can bring a client''s month in' USING ERRCODE = 'insufficient_privilege';
  END IF;
  IF p_client IS NULL OR p_client !~ '^[a-z][a-z0-9_]{2,39}$' OR p_client LIKE 'mock\_%' THEN
    RAISE EXCEPTION 'IMPORT_BAD_CLIENT: a client ID is 3 to 40 lower-case letters, digits or underscores, and not a sample''s' USING ERRCODE = 'check_violation';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.door_members m WHERE m.firm_id = firm AND m.user_id = p_reviewer AND m.kind = 'human' AND m.roles && ARRAY['reviewer']) THEN
    RAISE EXCEPTION 'IMPORT_NO_REVIEWER: the reviewer named is not a reviewer of this firm' USING ERRCODE = 'check_violation';
  END IF;
  IF v_month IS NULL OR v_month !~ '^\d{4}-(0[1-9]|1[0-2])$' OR v_month IS DISTINCT FROM p_rows->>'open' OR pkg IS NULL OR pkg !~ '^[0-9a-f]{64}$' THEN
    RAISE EXCEPTION 'IMPORT_BAD_PACKAGE: the package does not name its month and fingerprint' USING ERRCODE = 'check_violation';
  END IF;
  -- The same package, a second time.
  SELECT to_char(i.imported_at, 'YYYY-MM-DD') INTO seen FROM public.door_imports i WHERE i.firm_id = firm AND i.package_sha256 = pkg;
  IF seen IS NOT NULL THEN
    RAISE EXCEPTION 'IMPORT_PACKAGE_SEEN: this package was already brought in on %', seen USING ERRCODE = 'unique_violation';
  END IF;
  -- Any file of it brought in before (a chart, or a file with no rows, may repeat from month to month).
  SELECT x->>'name' INTO seen FROM jsonb_array_elements(p_package->'files') x
   WHERE NOT (x->>'repeatable')::boolean AND EXISTS (SELECT 1 FROM public.door_import_files d WHERE d.firm_id = firm AND d.sha256 = x->>'sha256' AND NOT d.repeatable)
   LIMIT 1;
  IF seen IS NOT NULL THEN
    RAISE EXCEPTION 'IMPORT_FILE_SEEN: % was already brought in, in an earlier package', seen USING ERRCODE = 'unique_violation';
  END IF;

  -- A new client only: no client's books are ever overwritten by a package.
  INSERT INTO public.door_clients (firm_id, client_id, settings)
    VALUES (firm, p_client, p_settings || jsonb_build_object('import', coalesce(p_settings->'import', '{}'::jsonb) || jsonb_build_object('fingerprint', 'sha256:' || pkg, 'month', v_month, 'by', who, 'at', to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'))))
    ON CONFLICT DO NOTHING;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'IMPORT_CLIENT_EXISTS: this firm already has a client with that ID, so nothing was brought in' USING ERRCODE = 'unique_violation';
  END IF;
  INSERT INTO public.door_imports (client_id, month, package_sha256, files) VALUES (p_client, v_month, pkg, p_package->'files') RETURNING import_id INTO imp;
  FOR f IN SELECT DISTINCT ON (x->>'sha256') x FROM jsonb_array_elements(p_package->'files') x LOOP
    INSERT INTO public.door_import_files (import_id, sha256, name, kind, repeatable) VALUES (imp, f->>'sha256', f->>'name', f->>'kind', (f->>'repeatable')::boolean);
  END LOOP;

  -- The client's own AI preparer, and who works on it: the person who brought it in and the reviewer they named.
  ai := 'ai-' || p_client;
  INSERT INTO public.door_members (firm_id, user_id, roles, kind, position)
    VALUES (firm, ai, ARRAY['preparer'], 'ai', (SELECT coalesce(max(m.position), 0) + 1 FROM public.door_members m WHERE m.firm_id = firm))
    ON CONFLICT DO NOTHING;
  INSERT INTO public.door_assignments (firm_id, user_id, client_id)
    SELECT DISTINCT firm, u, p_client FROM unnest(ARRAY[ai, who, p_reviewer]) AS u;

  PERFORM set_config('app.client_id', p_client, true);
  FOR a IN SELECT * FROM jsonb_array_elements(p_rows->'accounts') LOOP
    INSERT INTO public.ledger_accounts (firm_id, client_id, code, name, currency, control_kind)
      VALUES (firm, p_client, a->>'code', a->>'name', a->>'currency', a->>'control');
  END LOOP;
  INSERT INTO public.ledger_periods (firm_id, client_id, month) VALUES (firm, p_client, p_rows->>'closed'), (firm, p_client, p_rows->>'open');
  FOR e IN SELECT * FROM jsonb_array_elements(p_rows->'entries') LOOP
    INSERT INTO public.ledger_entries (firm_id, client_id, month, entry_date, memo, currency, idempotency_key, payload_hash, rule_id, rulebook_version)
      VALUES (firm, p_client, e->>'month', (e->>'date')::date, e->>'memo', p_rows->>'currency', e->>'key', 'sha256:' || pkg, 'imported', 'imported')
      RETURNING entry_id INTO id;
    n := 0;
    FOR l IN SELECT * FROM jsonb_array_elements(e->'lines') LOOP
      n := n + 1;
      INSERT INTO public.ledger_lines (entry_id, line_no, firm_id, client_id, account, amount, line_ref, memo, cleared)
        VALUES (id, n, firm, p_client, l->>'account', (l->>'amount')::numeric, l->>'ref', l->>'memo', (l->>'cleared')::boolean);
    END LOOP;
  END LOOP;
  -- Last month holds only the opening balances; it is closed once they are in.
  UPDATE public.ledger_periods SET status = 'closed' WHERE firm_id = firm AND client_id = p_client AND month = p_rows->>'closed';
  FOR o IN SELECT * FROM jsonb_array_elements(p_rows->'openItems') LOOP
    INSERT INTO public.ledger_open_items (firm_id, client_id, kind, party, amount, doc_date)
      VALUES (firm, p_client, o->>'kind', o->>'party', (o->>'amount')::numeric, (o->>'date')::date);
  END LOOP;
  -- The client stays set until the transaction ends: the ledger's own guards (every entry balances) run at commit,
  -- behind the client wall, and with no client set they would see no rows and pass anything (found 20 December 2026).
  RETURN 'imported';
END $$;
REVOKE ALL ON FUNCTION import_client_month(text, text, jsonb, jsonb, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION import_client_month(text, text, jsonb, jsonb, jsonb) TO ledger_app;
GRANT CREATE ON SCHEMA public TO import_maker;
ALTER FUNCTION import_client_month(text, text, jsonb, jsonb, jsonb) OWNER TO import_maker;
REVOKE CREATE ON SCHEMA public FROM import_maker;

-- Assumed by Claude:
-- - A package brings in a new client only. A second month for a client already brought in is a later change, with
--   its own test, because it must not touch the months the firm has worked on since.
