-- The sample client (step 22, his pick on 15 December 2026): an owner or admin presses one button and
-- the firm gets one made-up client, "mock_sample", with last month's made-up books, so a firm can try
-- the whole month before it connects real books.
--
-- The Worker's role (ledger_app) cannot write clients, members, assignments, accounts or periods, and
-- must not be given those rights. So one function does exactly this, and nothing else:
-- - the firm is the one the transaction already set (app.firm_id), never an argument;
-- - the caller must be a human owner or admin of that firm, read from door_members in this call;
-- - the client is always "mock_sample", so the function can make no other client;
-- - a second press finds the client there and changes nothing (the primary key decides, so two
--   presses at the same moment make one client);
-- - it runs as sample_maker, a role that cannot log in and cannot pass either wall: every insert
--   still meets the firm wall and the client wall.

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'sample_maker') THEN
    CREATE ROLE sample_maker NOLOGIN NOBYPASSRLS;
  END IF;
  -- Granted only when missing: roles are shared by every database on the server, and two set-ups at once must not collide.
  IF NOT pg_has_role(current_user, 'sample_maker', 'SET') THEN
    EXECUTE format('GRANT sample_maker TO %I WITH SET TRUE', current_user);
  END IF;
END $$;

GRANT SELECT, INSERT ON door_clients, door_members, door_assignments TO sample_maker;
GRANT SELECT, INSERT ON ledger_accounts, ledger_periods, ledger_entries, ledger_lines, ledger_open_items TO sample_maker;
GRANT UPDATE (status) ON ledger_periods TO sample_maker;

CREATE FUNCTION add_sample_client(p_user text, p_rows jsonb, p_settings jsonb) RETURNS text
  LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = pg_catalog, pg_temp AS $$
DECLARE
  firm   text := nullif(current_setting('app.firm_id', true), '');
  before text := current_setting('app.client_id', true);
  client constant text := 'mock_sample';
  ai     constant text := 'ai-mock_sample';
  who    text[];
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
  -- Step 24 (founder's decision, 18 December 2026): roles are a list; an owner or admin among them may.
  SELECT roles INTO who FROM public.door_members WHERE firm_id = firm AND user_id = p_user AND kind = 'human';
  IF who IS NULL OR NOT who && ARRAY['owner', 'admin'] THEN
    RAISE EXCEPTION 'SAMPLE_NOT_ADMIN: only the firm''s owner or an admin can add the sample client' USING ERRCODE = 'insufficient_privilege';
  END IF;
  IF coalesce(p_rows->>'open', '') !~ '^\d{4}-(0[1-9]|1[0-2])$' OR coalesce(p_rows->>'closed', '') !~ '^\d{4}-(0[1-9]|1[0-2])$' THEN
    RAISE EXCEPTION 'SAMPLE_BAD_MONTH: the sample month is not YYYY-MM' USING ERRCODE = 'check_violation';
  END IF;

  INSERT INTO public.door_clients (firm_id, client_id, settings) VALUES (firm, client, p_settings) ON CONFLICT DO NOTHING;
  IF NOT FOUND THEN
    RETURN 'exists';
  END IF;
  INSERT INTO public.door_members (firm_id, user_id, roles, kind, position)
    VALUES (firm, ai, ARRAY['preparer'], 'ai', (SELECT coalesce(max(position), 0) + 1 FROM public.door_members WHERE firm_id = firm))
    ON CONFLICT DO NOTHING;
  -- Everyone who runs or does the firm's work can see the sample; the role table still decides what each may do.
  INSERT INTO public.door_assignments (firm_id, user_id, client_id)
    SELECT firm, m.user_id, client FROM public.door_members m
     WHERE m.firm_id = firm AND (m.user_id = ai OR (m.kind = 'human' AND m.roles && ARRAY['owner', 'admin', 'reviewer', 'preparer']));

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
REVOKE ALL ON FUNCTION add_sample_client(text, jsonb, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION add_sample_client(text, jsonb, jsonb) TO ledger_app;
GRANT CREATE ON SCHEMA public TO sample_maker;
ALTER FUNCTION add_sample_client(text, jsonb, jsonb) OWNER TO sample_maker;
REVOKE CREATE ON SCHEMA public FROM sample_maker;

-- Assumed by Claude:
-- - "mock_sample" is the one sample client's ID; his words were "constrain the firm client name to be mock_...".
-- - Owners, admins, reviewers and preparers are all assigned (option a, my pick; his pick is still open on 15 December 2026).
-- - The made-up rows come from our own code (src/sample/template.ts), not from the person; a caller who reached this function another way could only fill the firm's own mock_sample, once.
