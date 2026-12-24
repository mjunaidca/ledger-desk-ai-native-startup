-- Step 42: the founder's weekly brief. Totals across firms, made once for each week and kept.
--
-- The Worker's role (ledger_app) can't read across firms, and still can't after this part. It may only call the three
-- functions below. They run as brief_reader, a role nobody logs in as, which reads a few named columns and writes the
-- two tables here. What comes back is counts and dollars: no firm, client, person, entry or document.
-- Each brief and each try at sending it is a row that is only ever added, so every use of this role leaves a mark.
-- Run after every other part (src/db/dev-setup.ts PARTS).

DO $$
BEGIN
  BEGIN
    CREATE ROLE brief_reader NOLOGIN NOBYPASSRLS;
  EXCEPTION WHEN duplicate_object OR unique_violation THEN NULL;
  END;
  IF NOT pg_has_role(current_user, 'brief_reader', 'SET') THEN
    EXECUTE format('GRANT brief_reader TO %I WITH SET TRUE', current_user);
  END IF;
END $$;

CREATE TABLE weekly_briefs (
  week    date PRIMARY KEY CHECK (extract(isodow FROM week) = 1),
  made_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  numbers jsonb NOT NULL
);
-- One row for each thing that happened to a week's message. 'sending' is written before the message leaves.
CREATE TABLE weekly_brief_sends (
  week  date NOT NULL REFERENCES weekly_briefs (week),
  n     int  NOT NULL CHECK (n >= 1),
  state text NOT NULL CHECK (state IN ('sending', 'sent', 'failed')),
  at    timestamptz NOT NULL DEFAULT clock_timestamp(),
  -- The words, on the week's first row only, so a second try sends exactly what the first one did.
  words text CHECK ((n = 1) = (words IS NOT NULL)),
  PRIMARY KEY (week, n)
);
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['weekly_briefs', 'weekly_brief_sends'] LOOP
    EXECUTE format('CREATE TRIGGER %I BEFORE UPDATE OR DELETE ON %I FOR EACH ROW EXECUTE FUNCTION usage_refuse_change()', t || '_no_change', t);
    EXECUTE format('CREATE TRIGGER %I BEFORE TRUNCATE ON %I FOR EACH STATEMENT EXECUTE FUNCTION usage_refuse_change()', t || '_no_truncate', t);
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', t);
    EXECUTE format('CREATE POLICY brief_only ON %I TO brief_reader USING (true) WITH CHECK (true)', t);
    EXECUTE format('REVOKE ALL ON %I FROM PUBLIC, ledger_app', t);
    EXECUTE format('GRANT SELECT, INSERT ON %I TO brief_reader', t);
  END LOOP;
END $$;

-- What the brief reads, column by column, and only to count it.
CREATE POLICY brief_reads ON door_firms FOR SELECT TO brief_reader USING (true);
CREATE POLICY brief_reads ON matters FOR SELECT TO brief_reader USING (true);
CREATE POLICY brief_reads ON matter_transitions FOR SELECT TO brief_reader USING (true);
CREATE POLICY brief_reads ON usage FOR SELECT TO brief_reader USING (true);
CREATE POLICY brief_reads ON usage_outcomes FOR SELECT TO brief_reader USING (true);
CREATE POLICY brief_reads ON usage_months_signed FOR SELECT TO brief_reader USING (true);
GRANT SELECT (firm_id, rehearsal) ON door_firms TO brief_reader;
GRANT SELECT (matter_id, firm_id, client_id, started_at) ON matters TO brief_reader;
GRANT SELECT (matter_id, step, to_state, at) ON matter_transitions TO brief_reader;
GRANT SELECT (firm_id, client_id, correlation_id, cost, currency, called_at) ON usage TO brief_reader;
GRANT SELECT (firm_id, client_id, correlation_id, entries, corrected_entries, decided_at, written_at, outcome_key) ON usage_outcomes TO brief_reader;
GRANT SELECT (firm_id, client_id, correlation_id, signed_at, sample) ON usage_months_signed TO brief_reader;
GRANT EXECUTE ON FUNCTION usage_activated_firms(timestamptz, timestamptz) TO brief_reader;

-- Makes the brief for the week starting `p_week`, or gives back the one already made: a week never gets a second one.
CREATE FUNCTION weekly_brief(p_week date) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp SET row_security = on AS $$
DECLARE
  from_at timestamptz := p_week::timestamp AT TIME ZONE 'UTC';
  to_at   timestamptz := (p_week + 7)::timestamp AT TIME ZONE 'UTC';
  made    jsonb;
BEGIN
  IF p_week IS NULL OR extract(isodow FROM p_week) <> 1 THEN RAISE EXCEPTION 'NOT_A_MONDAY: a week starts on a Monday'; END IF;
  IF to_at > now() THEN RAISE EXCEPTION 'NOT_OVER: this week has not ended'; END IF;
  IF NOT EXISTS (SELECT 1 FROM weekly_briefs WHERE week = p_week) THEN
    WITH
    -- Rehearsals and our own made-up clients are in no number (metrics.md).
    rehearsals AS (SELECT firm_id FROM door_firms WHERE rehearsal),
    samples AS (SELECT unnest(ARRAY['mock_sample', 'mock_sample_2']) AS client_id),
    months AS (
      SELECT m.matter_id, m.started_at,
             (SELECT min(t.at) FROM matter_transitions t WHERE t.matter_id = m.matter_id AND t.to_state LIKE 'waiting\_%') AS with_a_person_at,
             l.to_state, coalesce(l.at, m.started_at) AS moved_at
      FROM matters m
      LEFT JOIN LATERAL (SELECT t.to_state, t.at FROM matter_transitions t WHERE t.matter_id = m.matter_id ORDER BY t.step DESC LIMIT 1) l ON true
      WHERE m.firm_id NOT IN (SELECT firm_id FROM rehearsals) AND m.client_id NOT IN (SELECT client_id FROM samples)
    ),
    week_months AS (SELECT * FROM months WHERE started_at >= from_at AND started_at < to_at),
    signed AS (
      SELECT s.firm_id, s.correlation_id FROM usage_months_signed s
      WHERE NOT s.sample AND s.client_id NOT IN (SELECT client_id FROM samples) AND s.firm_id NOT IN (SELECT firm_id FROM rehearsals)
        AND s.signed_at >= from_at AND s.signed_at < to_at
    ),
    signed_cost AS (
      SELECT coalesce(sum(u.cost), 0) AS usd
      FROM signed s LEFT JOIN usage u ON u.firm_id = s.firm_id AND u.correlation_id = s.correlation_id AND u.currency = 'USD'
      GROUP BY s.firm_id, s.correlation_id
    ),
    outcome AS (
      SELECT DISTINCT ON (o.firm_id, o.correlation_id) o.entries, o.corrected_entries, o.decided_at FROM usage_outcomes o
      WHERE (o.client_id IS NULL OR o.client_id NOT IN (SELECT client_id FROM samples)) AND o.firm_id NOT IN (SELECT firm_id FROM rehearsals)
      ORDER BY o.firm_id, o.correlation_id, o.written_at DESC, o.decided_at DESC, o.outcome_key DESC
    ),
    week_outcomes AS (SELECT * FROM outcome WHERE decided_at >= from_at AND decided_at < to_at)
    SELECT jsonb_build_object(
      'firmsActivated', (SELECT count(*) FROM usage_activated_firms('-infinity', to_at) AS a(firm_id) WHERE a.firm_id NOT IN (SELECT firm_id FROM rehearsals)),
      'monthsSigned', (SELECT count(*) FROM signed),
      'monthsStarted', (SELECT count(*) FROM week_months),
      'onTime', (SELECT count(*) FROM week_months WHERE with_a_person_at <= started_at + interval '4 hours'),
      -- Started in the week and past its 4 hours without reaching a person in them. The rest are still inside theirs.
      'brokenPromise', (SELECT count(*) FROM week_months WHERE with_a_person_at > started_at + interval '4 hours' OR (with_a_person_at IS NULL AND started_at < now() - interval '4 hours')),
      -- As things stand when the brief is made, whichever week the month was started in.
      'stoppedNow', (SELECT count(*) FROM months WHERE to_state = 'stopped'),
      'unknownNow', (SELECT count(*) FROM months WHERE to_state = 'outcome_unknown'),
      -- 30 minutes from the start if no person has had it yet; if one has, from its last move.
      'lateNow', (SELECT count(*) FROM months WHERE coalesce(to_state, 'starting') IN ('starting', 'started')
                  AND CASE WHEN with_a_person_at IS NULL THEN started_at ELSE moved_at END < now() - interval '30 minutes'),
      'aiUsdPerSignedMonth', (SELECT round(avg(usd), 4)::text FROM signed_cost),
      'monthsOverOneUsd', (SELECT count(*) FROM signed_cost WHERE usd > 1),
      'entriesDecided', (SELECT coalesce(sum(entries), 0) FROM week_outcomes),
      'entriesAccepted', (SELECT coalesce(sum(entries - corrected_entries), 0) FROM week_outcomes),
      'rehearsalFirmsLeftOut', (SELECT count(*) FROM rehearsals)
    ) INTO made;
    -- Two runs at the same moment: the first row stands, and both give back that one.
    INSERT INTO weekly_briefs (week, numbers) VALUES (p_week, made) ON CONFLICT (week) DO NOTHING;
  END IF;
  RETURN (SELECT jsonb_build_object('week', b.week, 'madeAt', b.made_at, 'numbers', b.numbers,
                                    'before', (SELECT p.numbers FROM weekly_briefs p WHERE p.week = p_week - 7),
                                    -- Earlier weeks whose message never arrived for certain, so that none is forgotten.
                                    -- Counted from the first brief ever made, so a week that was never made is named too.
                                    'notArrived', (SELECT coalesce(jsonb_agg(w::date ORDER BY w), '[]')
                                                   FROM generate_series((SELECT min(week) FROM weekly_briefs)::timestamp, p_week::timestamp - interval '7 days', interval '7 days') w
                                                   WHERE NOT EXISTS (SELECT 1 FROM weekly_brief_sends s WHERE s.week = w::date AND s.state = 'sent')))
          FROM weekly_briefs b WHERE b.week = p_week);
END $$;

-- 'go': this caller, and nobody else, may send now. 'sent': it has gone. 'unknown': a try began and never said how it
-- ended, so it may have arrived; it is not sent again by itself.
CREATE FUNCTION weekly_brief_claim(p_week date, p_words text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp SET row_security = on AS $$
DECLARE last_n int; last_state text; added int;
BEGIN
  SELECT n, state INTO last_n, last_state FROM weekly_brief_sends WHERE week = p_week ORDER BY n DESC LIMIT 1;
  IF last_state = 'sent' THEN RETURN '{"may":"sent"}'; END IF;
  IF last_state = 'sending' THEN RETURN '{"may":"unknown"}'; END IF;
  INSERT INTO weekly_brief_sends (week, n, state, words) VALUES (p_week, coalesce(last_n, 0) + 1, 'sending', CASE WHEN last_n IS NULL THEN p_words END) ON CONFLICT DO NOTHING;
  GET DIAGNOSTICS added = ROW_COUNT;
  IF added = 0 THEN RETURN '{"may":"unknown"}'; END IF;
  RETURN jsonb_build_object('may', 'go', 'try', coalesce(last_n, 0) + 1, 'words', (SELECT words FROM weekly_brief_sends WHERE week = p_week AND n = 1));
END $$;

-- Ends the one try it names. Said twice it is kept once, and an old try's end can't close a newer one.
CREATE FUNCTION weekly_brief_ended(p_week date, p_try int, p_state text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp SET row_security = on AS $$
BEGIN
  IF p_state NOT IN ('sent', 'failed') OR NOT EXISTS (SELECT 1 FROM weekly_brief_sends WHERE week = p_week AND n = p_try AND state = 'sending') THEN
    RAISE EXCEPTION 'NOT_SENDING: this week has no such try';
  END IF;
  INSERT INTO weekly_brief_sends (week, n, state) VALUES (p_week, p_try + 1, p_state) ON CONFLICT DO NOTHING;
END $$;

REVOKE ALL ON FUNCTION weekly_brief(date), weekly_brief_claim(date, text), weekly_brief_ended(date, integer, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION weekly_brief(date), weekly_brief_claim(date, text), weekly_brief_ended(date, integer, text) TO ledger_app;
GRANT CREATE ON SCHEMA public TO brief_reader;
ALTER FUNCTION weekly_brief(date) OWNER TO brief_reader;
ALTER FUNCTION weekly_brief_claim(date, text) OWNER TO brief_reader;
ALTER FUNCTION weekly_brief_ended(date, integer, text) OWNER TO brief_reader;
-- The last statement is the part's marker (src/db/dev-setup.ts).
REVOKE CREATE ON SCHEMA public FROM brief_reader;

-- Assumed by Claude:
-- - "On time" is the promise in docs/service-levels.md: with a person within 4 hours of the start.
-- - A firm nobody marked as a rehearsal counts as real. The mark is the founder's (scripts/founder-marks.sh).
-- - The cost is model calls only. Support minutes, hosting and storage are measured nowhere yet (unit-economics.md).
-- - The Worker may call weekly_brief() because its own schedule must. A fault in the Worker could so show totals, never a
--   row. The founder decides on a second login before a second real firm starts (operations/spec-weekly-brief.md, line 6).
