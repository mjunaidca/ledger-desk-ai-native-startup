-- Step 24 (finding F-08): the sample client button no longer takes a user ID as an argument. The person is the one
-- set on the transaction, like the firm. The first function stays as it was and becomes the inner part: the app's
-- role can no longer call it, only the outer one can.
ALTER FUNCTION add_sample_client(text, jsonb, jsonb) RENAME TO add_sample_client_inner;
REVOKE ALL ON FUNCTION add_sample_client_inner(text, jsonb, jsonb) FROM PUBLIC, ledger_app;

CREATE FUNCTION add_sample_client(p_rows jsonb, p_settings jsonb) RETURNS text
  LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = pg_catalog, pg_temp AS $$
DECLARE
  who text := nullif(current_setting('app.user_id', true), '');
BEGIN
  IF who IS NULL THEN
    RAISE EXCEPTION 'SAMPLE_NOT_ADMIN: nobody is signed in on this request' USING ERRCODE = 'insufficient_privilege';
  END IF;
  RETURN public.add_sample_client_inner(who, p_rows, p_settings);
END $$;
REVOKE ALL ON FUNCTION add_sample_client(jsonb, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION add_sample_client(jsonb, jsonb) TO ledger_app;
GRANT CREATE ON SCHEMA public TO sample_maker;
ALTER FUNCTION add_sample_client(jsonb, jsonb) OWNER TO sample_maker;
REVOKE CREATE ON SCHEMA public FROM sample_maker;

-- Assumed by Claude:
-- - The database cannot see a sign-in. It trusts the Worker to set the person, as it does for the firm; what is gone is an argument that a caller could fill with somebody else.
