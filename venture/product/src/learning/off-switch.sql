-- Step 44's open finding, 27 December 2026: a firm's learning can be switched off again, and on. Before, a firm that had its
-- numbers learned for good, and a budget of 0 stopped only what is paid for.
--
-- Off: nothing of the firm is collected, proposed, tried, approved, put in a release, suggested or paid for. What was learned stays,
-- because rows are only ever added; it goes with the firm. Taking a lesson or a release back, and reporting an error, still work.
-- No row means that nobody ever switched it: then the founder's numbers decide, as before.
--
-- Run after src/learning/release-fixes-2.sql (src/db/dev-setup.ts PARTS), before the code. The Worker of before runs on it too.
GRANT CREATE ON SCHEMA public TO release_keeper;

CREATE TABLE learning_switch (
  firm_id  text NOT NULL REFERENCES door_firms (firm_id),
  n        integer NOT NULL CHECK (n > 0),
  learning text NOT NULL CHECK (learning IN ('on', 'off')),
  at       timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (firm_id, n)
);
ALTER TABLE learning_switch ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_switch FORCE ROW LEVEL SECURITY;
CREATE POLICY keeper_one_firm ON learning_switch FOR ALL TO release_keeper USING (firm_id = current_setting('app.firm_id', true)) WITH CHECK (firm_id = current_setting('app.firm_id', true));
CREATE POLICY firm_not_leaving ON learning_switch AS RESTRICTIVE FOR ALL TO release_keeper USING (NOT firm_leaving(firm_id)) WITH CHECK (NOT firm_leaving(firm_id));
CREATE POLICY firm_eraser_one_firm ON learning_switch FOR ALL TO firm_eraser USING (erasing_this(firm_id)) WITH CHECK (erasing_this(firm_id));
CREATE TRIGGER learning_switch_no_change BEFORE UPDATE OR DELETE ON learning_switch FOR EACH ROW EXECUTE FUNCTION controls_refuse_change();
CREATE TRIGGER learning_switch_no_truncate BEFORE TRUNCATE ON learning_switch FOR EACH STATEMENT EXECUTE FUNCTION controls_refuse_change();
GRANT SELECT, INSERT ON learning_switch TO release_keeper;
GRANT SELECT, UPDATE, DELETE ON learning_switch TO firm_eraser;

CREATE FUNCTION learning_off() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
  SELECT coalesce((SELECT s.learning = 'off' FROM learning_switch s WHERE s.firm_id = current_setting('app.firm_id', true) ORDER BY s.n DESC LIMIT 1), false)
$$;
-- While it is off the firm has no numbers. Every stop rule that asks for them holds: no dream, no paid call, no trial, no promotion.
CREATE OR REPLACE FUNCTION learning_setting() RETURNS learning_settings LANGUAGE sql STABLE AS $$
  SELECT s FROM learning_settings s WHERE s.firm_id = current_setting('app.firm_id', true) AND NOT learning_off() ORDER BY s.n DESC LIMIT 1
$$;
-- A new approved lesson and a new release are refused at the row itself, also before the lesson goes to the embeddings model.
CREATE FUNCTION learning_must_be_on() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  IF learning_off() THEN RAISE EXCEPTION 'LESSON_OFF: learning is switched off for this firm' USING ERRCODE = 'check_violation'; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER learning_must_be_on BEFORE INSERT ON memory FOR EACH ROW WHEN (NEW.status = 'verified') EXECUTE FUNCTION learning_must_be_on();
CREATE TRIGGER learning_must_be_on BEFORE INSERT ON releases FOR EACH ROW EXECUTE FUNCTION learning_must_be_on();

-- The founder's own command (scripts/release.sh), as the database's owner. The Worker may not call it. It waits its turn with the
-- firm's reservations, so once "off" is said no later call is paid for; one that was already on its way comes back.
CREATE FUNCTION learning_switch_founder(p_learning text) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE f text := release_turn(); last record;
BEGIN
  SELECT s.n, s.learning INTO last FROM learning_switch s WHERE s.firm_id = f ORDER BY s.n DESC LIMIT 1;
  IF p_learning = 'on' AND NOT EXISTS (SELECT 1 FROM learning_settings s WHERE s.firm_id = f) THEN
    RAISE EXCEPTION 'LEARNING_NO_NUMBERS: set the firm''s seven numbers first' USING ERRCODE = 'check_violation';
  END IF;
  IF last.learning = p_learning OR (last IS NULL AND p_learning = 'on') THEN RETURN 'already ' || p_learning; END IF;
  INSERT INTO learning_switch (firm_id, n, learning) VALUES (f, coalesce(last.n, 0) + 1, p_learning);
  RETURN p_learning;
END $$;

ALTER FUNCTION learning_off() OWNER TO release_keeper;
ALTER FUNCTION learning_must_be_on() OWNER TO release_keeper;
ALTER FUNCTION learning_switch_founder(text) OWNER TO release_keeper;
REVOKE ALL ON FUNCTION learning_off(), learning_must_be_on(), learning_switch_founder(text) FROM PUBLIC;
REVOKE CREATE ON SCHEMA public FROM release_keeper;
GRANT EXECUTE ON FUNCTION learning_switch_founder(text), learning_off() TO CURRENT_USER;
-- The last statement is the part's marker (src/db/dev-setup.ts).
GRANT EXECUTE ON FUNCTION learning_off() TO ledger_app;

-- Assumed by Claude:
-- - A firm that is switched on again also learns from the months that ended while it was off, as one that is switched on for the first
--   time learns from its older months. To leave those months out needs a decision of its own.
-- - A month that has its release keeps that record while learning is off, and gets its lessons back when it is on again.
