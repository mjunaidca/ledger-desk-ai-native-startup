-- WhatsApp and Telegram (step 20, stage 8): which number or account is linked to which member, the
-- one-time codes that link them, the message IDs already handled, and wrong codes typed.
--
-- A message arrives before we know its firm: the number is all we have. So the two lookups that cross
-- firms (whose number is this; whose code is this) are functions that run as channel_router, a role
-- that cannot log in, can read only these tables, and returns one row for the number or code given.
-- The app (ledger_app) never reads the codes or another firm's links. Links and wrong tries carry the
-- firm and sit behind the same forced firm wall as the door's records.

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'ledger_app') THEN
    CREATE ROLE ledger_app NOLOGIN NOBYPASSRLS;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'channel_router') THEN
    CREATE ROLE channel_router NOLOGIN NOBYPASSRLS;
  END IF;
  -- An owner who is not a superuser (as on Neon) may hand a function over only to a role it can act as.
  EXECUTE format('GRANT channel_router TO %I WITH SET TRUE', current_user);
END $$;

CREATE TABLE channel_messages (
  channel text NOT NULL CHECK (channel IN ('whatsapp', 'telegram')),
  message_id text NOT NULL CHECK (length(message_id) BETWEEN 1 AND 200),
  at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (channel, message_id)
);

-- Only the code's hash is kept. One live code per number: a new one replaces the old.
CREATE TABLE channel_codes (
  code_hash text PRIMARY KEY CHECK (code_hash ~ '^[0-9a-f]{64}$'),
  channel text NOT NULL CHECK (channel IN ('whatsapp', 'telegram')),
  address text NOT NULL,
  expires_at bigint NOT NULL,
  UNIQUE (channel, address)
);

-- One number, one member.
CREATE TABLE channel_links (
  channel text NOT NULL CHECK (channel IN ('whatsapp', 'telegram')),
  address text NOT NULL,
  firm_id text NOT NULL,
  user_id text NOT NULL,
  at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (channel, address)
);

CREATE TABLE channel_misses (
  firm_id text NOT NULL,
  user_id text NOT NULL,
  at bigint NOT NULL
);
CREATE INDEX channel_misses_member ON channel_misses (firm_id, user_id, at);

-- Forced on all four. The firm's two tables have the firm wall; the router may read every link
-- (to find a number's member) and handle every code and message ID; the app has no policy on those.
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['channel_messages', 'channel_codes', 'channel_links', 'channel_misses'] LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', t);
  END LOOP;
  FOREACH t IN ARRAY ARRAY['channel_links', 'channel_misses'] LOOP
    EXECUTE format($p$CREATE POLICY firm_wall ON %I TO ledger_app
      USING (firm_id = current_setting('app.firm_id', true))
      WITH CHECK (firm_id = current_setting('app.firm_id', true))$p$, t);
  END LOOP;
END $$;
CREATE POLICY router_reads ON channel_links FOR SELECT TO channel_router USING (true);
CREATE POLICY router_handles ON channel_codes TO channel_router USING (true) WITH CHECK (true);
CREATE POLICY router_handles ON channel_messages TO channel_router USING (true) WITH CHECK (true);

GRANT SELECT, INSERT ON channel_links, channel_misses TO ledger_app;
GRANT SELECT ON channel_links TO channel_router;
GRANT SELECT, INSERT, UPDATE, DELETE ON channel_codes TO channel_router;
GRANT SELECT, INSERT ON channel_messages TO channel_router;

-- True the first time this message ID is seen on this channel.
CREATE FUNCTION channel_claim_message(p_channel text, p_id text) RETURNS boolean
  LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, pg_temp AS $$
DECLARE n int;
BEGIN
  INSERT INTO public.channel_messages (channel, message_id) VALUES (p_channel, p_id) ON CONFLICT DO NOTHING;
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n = 1;
END $$;

-- The member a number is linked to, or no row.
CREATE FUNCTION channel_link_of(p_channel text, p_address text) RETURNS TABLE (firm_id text, user_id text)
  LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog, pg_temp
  AS 'SELECT l.firm_id, l.user_id FROM public.channel_links l WHERE l.channel = p_channel AND l.address = p_address';

-- A new code for a number replaces its earlier one, in one statement.
CREATE FUNCTION channel_put_code(p_channel text, p_address text, p_hash text, p_expires bigint) RETURNS void
  LANGUAGE sql SECURITY DEFINER SET search_path = pg_catalog, pg_temp
  AS 'INSERT INTO public.channel_codes (code_hash, channel, address, expires_at) VALUES (p_hash, p_channel, p_address, p_expires)
      ON CONFLICT (channel, address) DO UPDATE SET code_hash = EXCLUDED.code_hash, expires_at = EXCLUDED.expires_at';

-- Removes the code and returns its number, once: of two people typing it at the same moment, one gets it.
CREATE FUNCTION channel_take_code(p_channel text, p_hash text) RETURNS TABLE (address text, expires_at bigint)
  LANGUAGE sql SECURITY DEFINER SET search_path = pg_catalog, pg_temp
  AS 'DELETE FROM public.channel_codes c WHERE c.code_hash = p_hash AND c.channel = p_channel RETURNING c.address, c.expires_at';

DO $$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['channel_claim_message(text, text)', 'channel_link_of(text, text)', 'channel_put_code(text, text, text, bigint)', 'channel_take_code(text, text)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO ledger_app', f);
  END LOOP;
END $$;
-- Taking a function over needs the right to create in the schema, for that moment only.
GRANT CREATE ON SCHEMA public TO channel_router;
ALTER FUNCTION channel_claim_message(text, text) OWNER TO channel_router;
ALTER FUNCTION channel_link_of(text, text) OWNER TO channel_router;
ALTER FUNCTION channel_put_code(text, text, text, bigint) OWNER TO channel_router;
ALTER FUNCTION channel_take_code(text, text) OWNER TO channel_router;
REVOKE CREATE ON SCHEMA public FROM channel_router;

-- Assumed by Claude:
-- - Message IDs and codes hold no firm's data (an ID, a hash, a number), so they carry no firm; they are reached only through the four functions above.
-- - Old message IDs and run-out codes are never cleared yet; a clean-up job is a later step's.
