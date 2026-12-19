-- A database made before step 24's "roles as a list" (the founder's decision, 18 December 2026), for
-- test/native/roles-list.node.ts: door_members keeps one role in a text column, with the two checks it had, and the
-- three functions that read it have the bodies they had then (git 000cada and the staged second sample). The test
-- builds a database from today's files, applies this while door_members is still empty, adds members the old way,
-- and then runs the upgrade part (src/dsor/records/roles-list.sql) over it.
-- Frozen: never edit it to follow a later change. It stands for the databases that already exist.

ALTER TABLE door_members DROP CONSTRAINT door_members_roles, DROP CONSTRAINT door_members_client_alone, DROP CONSTRAINT door_members_ai_preparer;
ALTER TABLE door_members ALTER COLUMN roles TYPE text USING roles[1];
ALTER TABLE door_members RENAME COLUMN roles TO role;
ALTER TABLE door_members ADD CONSTRAINT door_members_role CHECK (role IN ('owner', 'admin', 'reviewer', 'preparer', 'viewer', 'client'));
ALTER TABLE door_members ADD CONSTRAINT door_members_check CHECK (kind = 'human' OR role = 'preparer');

CREATE OR REPLACE FUNCTION auth_copy_member() RETURNS trigger
  LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  IF TG_OP IN ('UPDATE', 'DELETE') THEN
    PERFORM set_config('app.firm_id', OLD."organizationId", true);
    IF TG_OP = 'DELETE' OR NEW."userId" IS DISTINCT FROM OLD."userId" OR NEW."organizationId" IS DISTINCT FROM OLD."organizationId" THEN
      DELETE FROM door_assignments WHERE firm_id = OLD."organizationId" AND user_id = OLD."userId";
      DELETE FROM door_members WHERE firm_id = OLD."organizationId" AND user_id = OLD."userId";
    END IF;
  END IF;
  IF TG_OP IN ('INSERT', 'UPDATE') THEN
    PERFORM set_config('app.firm_id', NEW."organizationId", true);
    INSERT INTO door_members (firm_id, user_id, role, kind, position)
      VALUES (NEW."organizationId", NEW."userId", NEW.role, 'human',
              (SELECT coalesce(max(position), 0) + 1 FROM door_members WHERE firm_id = NEW."organizationId"))
      ON CONFLICT (firm_id, user_id) DO UPDATE SET role = EXCLUDED.role;
  END IF;
  RETURN NULL;
END $$;

CREATE OR REPLACE FUNCTION add_sample_client_inner(p_user text, p_rows jsonb, p_settings jsonb) RETURNS text
  LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = pg_catalog, pg_temp AS $$
DECLARE
  firm   text := nullif(current_setting('app.firm_id', true), '');
  before text := current_setting('app.client_id', true);
  client constant text := 'mock_sample';
  ai     constant text := 'ai-mock_sample';
  who    text;
  e      jsonb;
  l      jsonb;
  o      jsonb;
  a      jsonb;
  id     uuid;
  n      int;
BEGIN
  IF firm IS NULL THEN
    RAISE EXCEPTION 'SAMPLE_NO_FIRM: no firm is set for this request, so no sample client was added' USING ERRCODE = 'insufficient_privilege';
  END IF;
  SELECT role INTO who FROM public.door_members WHERE firm_id = firm AND user_id = p_user AND kind = 'human';
  IF who IS NULL OR who NOT IN ('owner', 'admin') THEN
    RAISE EXCEPTION 'SAMPLE_NOT_ADMIN: only the firm''s owner or an admin can add the sample client' USING ERRCODE = 'insufficient_privilege';
  END IF;
  IF coalesce(p_rows->>'open', '') !~ '^\d{4}-(0[1-9]|1[0-2])$' OR coalesce(p_rows->>'closed', '') !~ '^\d{4}-(0[1-9]|1[0-2])$' THEN
    RAISE EXCEPTION 'SAMPLE_BAD_MONTH: the sample month is not YYYY-MM' USING ERRCODE = 'check_violation';
  END IF;

  INSERT INTO public.door_clients (firm_id, client_id, settings) VALUES (firm, client, p_settings) ON CONFLICT DO NOTHING;
  IF NOT FOUND THEN
    RETURN 'exists';
  END IF;
  INSERT INTO public.door_members (firm_id, user_id, role, kind, position)
    VALUES (firm, ai, 'preparer', 'ai', (SELECT coalesce(max(position), 0) + 1 FROM public.door_members WHERE firm_id = firm))
    ON CONFLICT DO NOTHING;
  -- Everyone who runs or does the firm's work can see the sample; the role table still decides what each may do.
  INSERT INTO public.door_assignments (firm_id, user_id, client_id)
    SELECT firm, m.user_id, client FROM public.door_members m
     WHERE m.firm_id = firm AND (m.user_id = ai OR (m.kind = 'human' AND m.role IN ('owner', 'admin', 'reviewer', 'preparer')));

  PERFORM set_config('app.client_id', client, true);
  FOR a IN SELECT * FROM jsonb_array_elements(p_rows->'accounts') LOOP
    INSERT INTO public.ledger_accounts (firm_id, client_id, code, name, currency, control_kind)
      VALUES (firm, client, a->>'code', a->>'name', a->>'currency', a->>'control');
  END LOOP;
  INSERT INTO public.ledger_periods (firm_id, client_id, month) VALUES (firm, client, p_rows->>'closed'), (firm, client, p_rows->>'open');
  FOR e IN SELECT * FROM jsonb_array_elements(p_rows->'entries') LOOP
    INSERT INTO public.ledger_entries (firm_id, client_id, month, entry_date, memo, currency, idempotency_key, payload_hash, rule_id, rulebook_version)
      VALUES (firm, client, e->>'month', (e->>'date')::date, e->>'memo', p_rows->>'currency', e->>'key', 'made-up', 'made-up', 'made-up')
      RETURNING entry_id INTO id;
    n := 0;
    FOR l IN SELECT * FROM jsonb_array_elements(e->'lines') LOOP
      n := n + 1;
      INSERT INTO public.ledger_lines (entry_id, line_no, firm_id, client_id, account, amount, line_ref, memo, cleared)
        VALUES (id, n, firm, client, l->>'account', (l->>'amount')::numeric, l->>'ref', l->>'memo', (l->>'cleared')::boolean);
    END LOOP;
    IF e->>'month' = p_rows->>'closed' THEN
      UPDATE public.ledger_periods SET status = 'closed' WHERE firm_id = firm AND client_id = client AND month = p_rows->>'closed';
    END IF;
  END LOOP;
  FOR o IN SELECT * FROM jsonb_array_elements(p_rows->'openItems') LOOP
    INSERT INTO public.ledger_open_items (firm_id, client_id, kind, party, amount, doc_date)
      VALUES (firm, client, o->>'kind', o->>'party', (o->>'amount')::numeric, (o->>'date')::date);
  END LOOP;
  PERFORM set_config('app.client_id', coalesce(before, ''), true);
  RETURN 'added';
END $$;

CREATE OR REPLACE FUNCTION add_sample_client_named(p_user text, p_client text, p_rows jsonb, p_settings jsonb) RETURNS text
  LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = pg_catalog, pg_temp AS $$
DECLARE
  firm   text := nullif(current_setting('app.firm_id', true), '');
  before text := current_setting('app.client_id', true);
  ai     text;
  who    text;
  e      jsonb;
  l      jsonb;
  o      jsonb;
  a      jsonb;
  doc    jsonb;
  id     uuid;
  n      int;
  k      bigint;
BEGIN
  IF p_client IS NULL OR p_client NOT IN ('mock_sample', 'mock_sample_2') THEN
    RAISE EXCEPTION 'SAMPLE_UNKNOWN: there is no such sample client' USING ERRCODE = 'insufficient_privilege';
  END IF;
  ai := 'ai-' || p_client;
  IF firm IS NULL THEN
    RAISE EXCEPTION 'SAMPLE_NO_FIRM: no firm is set for this request, so no sample client was added' USING ERRCODE = 'insufficient_privilege';
  END IF;
  SELECT role INTO who FROM public.door_members WHERE firm_id = firm AND user_id = p_user AND kind = 'human';
  IF who IS NULL OR who NOT IN ('owner', 'admin') THEN
    RAISE EXCEPTION 'SAMPLE_NOT_ADMIN: only the firm''s owner or an admin can add the sample client' USING ERRCODE = 'insufficient_privilege';
  END IF;
  IF coalesce(p_rows->>'open', '') !~ '^\d{4}-(0[1-9]|1[0-2])$' OR coalesce(p_rows->>'closed', '') !~ '^\d{4}-(0[1-9]|1[0-2])$' THEN
    RAISE EXCEPTION 'SAMPLE_BAD_MONTH: the sample month is not YYYY-MM' USING ERRCODE = 'check_violation';
  END IF;

  INSERT INTO public.door_clients (firm_id, client_id, settings) VALUES (firm, p_client, p_settings) ON CONFLICT DO NOTHING;
  IF NOT FOUND THEN
    RETURN 'exists';
  END IF;
  INSERT INTO public.door_members (firm_id, user_id, role, kind, position)
    VALUES (firm, ai, 'preparer', 'ai', (SELECT coalesce(max(position), 0) + 1 FROM public.door_members WHERE firm_id = firm))
    ON CONFLICT DO NOTHING;
  INSERT INTO public.door_assignments (firm_id, user_id, client_id)
    SELECT firm, m.user_id, p_client FROM public.door_members m
     WHERE m.firm_id = firm AND (m.user_id = ai OR (m.kind = 'human' AND m.role IN ('owner', 'admin', 'reviewer', 'preparer')));

  PERFORM set_config('app.client_id', p_client, true);
  FOR a IN SELECT * FROM jsonb_array_elements(p_rows->'accounts') LOOP
    INSERT INTO public.ledger_accounts (firm_id, client_id, code, name, currency, control_kind)
      VALUES (firm, p_client, a->>'code', a->>'name', a->>'currency', a->>'control');
  END LOOP;
  INSERT INTO public.ledger_periods (firm_id, client_id, month) VALUES (firm, p_client, p_rows->>'closed'), (firm, p_client, p_rows->>'open');
  FOR e IN SELECT * FROM jsonb_array_elements(p_rows->'entries') LOOP
    INSERT INTO public.ledger_entries (firm_id, client_id, month, entry_date, memo, currency, idempotency_key, payload_hash, rule_id, rulebook_version)
      VALUES (firm, p_client, e->>'month', (e->>'date')::date, e->>'memo', p_rows->>'currency', e->>'key', 'made-up', 'made-up', 'made-up')
      RETURNING entry_id INTO id;
    n := 0;
    FOR l IN SELECT * FROM jsonb_array_elements(e->'lines') LOOP
      n := n + 1;
      INSERT INTO public.ledger_lines (entry_id, line_no, firm_id, client_id, account, amount, line_ref, memo, cleared)
        VALUES (id, n, firm, p_client, l->>'account', (l->>'amount')::numeric, l->>'ref', l->>'memo', (l->>'cleared')::boolean);
    END LOOP;
    IF e->>'month' = p_rows->>'closed' THEN
      UPDATE public.ledger_periods SET status = 'closed' WHERE firm_id = firm AND client_id = p_client AND month = p_rows->>'closed';
    END IF;
  END LOOP;
  FOR o IN SELECT * FROM jsonb_array_elements(p_rows->'openItems') LOOP
    INSERT INTO public.ledger_open_items (firm_id, client_id, kind, party, amount, doc_date)
      VALUES (firm, p_client, o->>'kind', o->>'party', (o->>'amount')::numeric, (o->>'date')::date);
  END LOOP;
  -- The made-up receipts, kept as received from the client's own AI preparer (the sample has no person who sent them).
  FOR doc IN SELECT * FROM jsonb_array_elements(coalesce(p_rows->'documents', '[]'::jsonb)) LOOP
    k := nextval('public.door_seq');
    INSERT INTO public.door_documents (document_id, n, firm_id, client_id, sha256, name, sent_by)
      VALUES ('doc_' || k, k, firm, p_client, doc->>'sha256', doc->>'name', ai);
  END LOOP;
  PERFORM set_config('app.client_id', coalesce(before, ''), true);
  RETURN 'added';
END $$;
