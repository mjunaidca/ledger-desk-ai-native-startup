-- Step 24, 18 December 2026 (the founder: "Add another sample client ... and add entries for approval"): a second
-- made-up client, "mock_sample_2", whose month has work in it: one card charge in a holding account and the receipt
-- that shows it. Same guards as the first (src/sample/schema.sql and signed-in-user.sql):
-- - the firm is the transaction's (app.firm_id) and the person is the transaction's (app.user_id), never arguments;
-- - the person must be a human owner or admin of that firm;
-- - the client is one of the two fixed sample IDs, chosen by a word, so no caller can name any other client;
-- - each client gets its own AI preparer, ai-<client>, assigned to that client only;
-- - a second press changes nothing; it runs as sample_maker, which cannot pass either wall.
-- The first sample's functions stay; the two-argument button still makes mock_sample exactly as before.

GRANT SELECT, INSERT ON door_documents TO sample_maker;
GRANT USAGE ON SEQUENCE door_seq TO sample_maker;

CREATE FUNCTION add_sample_client_named(p_user text, p_client text, p_rows jsonb, p_settings jsonb) RETURNS text
  LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = pg_catalog, pg_temp AS $$
DECLARE
  firm   text := nullif(current_setting('app.firm_id', true), '');
  before text := current_setting('app.client_id', true);
  ai     text;
  who    text[];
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
  -- Step 24 (founder's decision, 18 December 2026): roles are a list; an owner or admin among them may.
  SELECT roles INTO who FROM public.door_members WHERE firm_id = firm AND user_id = p_user AND kind = 'human';
  IF who IS NULL OR NOT who && ARRAY['owner', 'admin'] THEN
    RAISE EXCEPTION 'SAMPLE_NOT_ADMIN: only the firm''s owner or an admin can add the sample client' USING ERRCODE = 'insufficient_privilege';
  END IF;
  IF coalesce(p_rows->>'open', '') !~ '^\d{4}-(0[1-9]|1[0-2])$' OR coalesce(p_rows->>'closed', '') !~ '^\d{4}-(0[1-9]|1[0-2])$' THEN
    RAISE EXCEPTION 'SAMPLE_BAD_MONTH: the sample month is not YYYY-MM' USING ERRCODE = 'check_violation';
  END IF;

  INSERT INTO public.door_clients (firm_id, client_id, settings) VALUES (firm, p_client, p_settings) ON CONFLICT DO NOTHING;
  IF NOT FOUND THEN
    RETURN 'exists';
  END IF;
  INSERT INTO public.door_members (firm_id, user_id, roles, kind, position)
    VALUES (firm, ai, ARRAY['preparer'], 'ai', (SELECT coalesce(max(position), 0) + 1 FROM public.door_members WHERE firm_id = firm))
    ON CONFLICT DO NOTHING;
  INSERT INTO public.door_assignments (firm_id, user_id, client_id)
    SELECT firm, m.user_id, p_client FROM public.door_members m
     WHERE m.firm_id = firm AND (m.user_id = ai OR (m.kind = 'human' AND m.roles && ARRAY['owner', 'admin', 'reviewer', 'preparer']));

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
REVOKE ALL ON FUNCTION add_sample_client_named(text, text, jsonb, jsonb) FROM PUBLIC;

-- The button: which sample, by a word. The person is the transaction's.
CREATE FUNCTION add_sample_client(p_which text, p_rows jsonb, p_settings jsonb) RETURNS text
  LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = pg_catalog, pg_temp AS $$
DECLARE
  who text := nullif(current_setting('app.user_id', true), '');
BEGIN
  IF who IS NULL THEN
    RAISE EXCEPTION 'SAMPLE_NOT_ADMIN: nobody is signed in on this request' USING ERRCODE = 'insufficient_privilege';
  END IF;
  IF p_which = 'second' THEN
    RETURN public.add_sample_client_named(who, 'mock_sample_2', p_rows, p_settings);
  END IF;
  RAISE EXCEPTION 'SAMPLE_UNKNOWN: there is no such sample client' USING ERRCODE = 'insufficient_privilege';
END $$;
REVOKE ALL ON FUNCTION add_sample_client(text, jsonb, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION add_sample_client(text, jsonb, jsonb) TO ledger_app;
GRANT CREATE ON SCHEMA public TO sample_maker;
ALTER FUNCTION add_sample_client_named(text, text, jsonb, jsonb) OWNER TO sample_maker;
ALTER FUNCTION add_sample_client(text, jsonb, jsonb) OWNER TO sample_maker;
REVOKE CREATE ON SCHEMA public FROM sample_maker;

-- Assumed by Claude:
-- - The two-argument button keeps making mock_sample through its own functions, unchanged, so nothing that works today moves.
-- - The receipt's bytes are put in the evidence store by the Worker after the database says "added"; the database keeps only its name and fingerprint.
