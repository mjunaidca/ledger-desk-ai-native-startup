-- Step 24 (F-02, F-03, F-04): looking at a code before using it, one live code per number, and removing a
-- number. Added to the tables of schema.sql, which staging already has; needs them first.

-- What number a code is for, without using the code up.
CREATE FUNCTION channel_peek_code(p_channel text, p_hash text) RETURNS TABLE (address text, expires_at bigint)
  LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog, pg_temp
  AS 'SELECT c.address, c.expires_at FROM public.channel_codes c WHERE c.code_hash = p_hash AND c.channel = p_channel';

-- A code for a number that has no live one. False, and nothing kept, while an earlier code still works.
CREATE FUNCTION channel_offer_code(p_channel text, p_address text, p_hash text, p_expires bigint, p_now bigint) RETURNS boolean
  LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, pg_temp AS $$
DECLARE n int;
BEGIN
  INSERT INTO public.channel_codes AS c (code_hash, channel, address, expires_at) VALUES (p_hash, p_channel, p_address, p_expires)
    ON CONFLICT (channel, address) DO UPDATE SET code_hash = EXCLUDED.code_hash, expires_at = EXCLUDED.expires_at
    WHERE c.expires_at <= p_now;
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n = 1;
END $$;

DO $$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['channel_peek_code(text, text)', 'channel_offer_code(text, text, text, bigint, bigint)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO ledger_app', f);
  END LOOP;
END $$;
GRANT CREATE ON SCHEMA public TO channel_router;
ALTER FUNCTION channel_peek_code(text, text) OWNER TO channel_router;
ALTER FUNCTION channel_offer_code(text, text, text, bigint, bigint) OWNER TO channel_router;
REVOKE CREATE ON SCHEMA public FROM channel_router;

-- The firm wall of schema.sql covers DELETE too: only the firm's own links. The code names the member.
GRANT DELETE ON channel_links TO ledger_app;

-- Assumed by Claude:
-- - channel_put_code stays until no deployed Worker calls it; nothing in src/ does any more.
