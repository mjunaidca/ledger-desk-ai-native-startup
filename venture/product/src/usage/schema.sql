-- Step 25: usage rows, so cost and the verified autonomy rate can be seen per job (book lessons 35.6 and 36.8).
--
-- A job is one unit of work started by one trigger: a month close (one Workflow), one chat turn with the
-- worker, or one MCP tool call. One correlation ID follows it everywhere, log lines included.
--
--   usage_jobs         one row per job, written when it starts
--   usage              one row per model call, written where the firm's budget counts it (src/month/coordinator.ts)
--   usage_job_entries  one row per entry a job proposed, so a person's decision can be traced back to the job
--   usage_outcomes     the job's outcome once a person has decided every entry it proposed: accepted or corrected,
--                      with the review minutes. A later outcome is a new row; the newest one counts.
--   usage_months_signed  one row per client month signed by the firm's reviewer, written at its hand-over, for
--                      activation (the founder's rule, 19 December 2026: a firm's first client month signed)
--
-- Like the door's records and the case file, nothing here is ever updated or deleted, by anyone. Row-level security
-- is forced on every table: a transaction sees only its own firm, and when it also names a client (app.client_id),
-- only that client. The Worker's role (ledger_app) may read and add, never change. The firm's coordinator is the
-- only writer in the Worker (one per firm), so rows reach this database from one place.
--
-- The weekly report runs as usage_reporter: it cannot log in, reads these five tables for every firm, and reads
-- nothing else (not the door's records, the case file or the ledger). The owner steps into it to run the report.

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'ledger_app') THEN
    CREATE ROLE ledger_app NOLOGIN NOBYPASSRLS;
  END IF;
  -- A role belongs to the whole server, so two databases set up at the same moment (the tests do this) may both
  -- try to make it. The second one finds it made.
  BEGIN
    CREATE ROLE usage_reporter NOLOGIN NOBYPASSRLS;
  EXCEPTION WHEN duplicate_object OR unique_violation THEN NULL;
  END;
  -- The owner may step into the report's role (and only the owner): an owner who is not a superuser, as on Neon,
  -- may do so only when given it like this.
  EXECUTE format('GRANT usage_reporter TO %I WITH SET TRUE', current_user);
END $$;

CREATE TABLE usage_jobs (
  firm_id        text NOT NULL,
  correlation_id text NOT NULL CHECK (correlation_id ~ '^[A-Za-z0-9_.:-]{1,200}$'),
  kind           text NOT NULL CHECK (kind IN ('month_close', 'chat_turn', 'mcp_call')),
  -- Null when the job names no client, such as an MCP call that lists the person's clients.
  client_id      text,
  month          text CHECK (month IS NULL OR month ~ '^\d{4}-\d{2}$'),
  -- The tool's name for an MCP call; null for the other kinds.
  what           text,
  started_at     timestamptz NOT NULL,
  written_at     timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (firm_id, correlation_id)
);

CREATE TABLE usage (
  firm_id            text NOT NULL,
  -- The model call's own ID: the conversation's object and Pi's transcript entry. The same call twice is one row.
  call_id            text NOT NULL,
  correlation_id     text NOT NULL,
  job_kind           text NOT NULL CHECK (job_kind IN ('month_close', 'chat_turn', 'mcp_call')),
  client_id          text,
  model              text NOT NULL,
  provider           text NOT NULL,
  -- As the provider reported them. tokens_in leaves out the tokens read from or written to the prompt cache,
  -- which are priced apart (src/prices.ts).
  tokens_in          bigint NOT NULL CHECK (tokens_in >= 0),
  tokens_out         bigint NOT NULL CHECK (tokens_out >= 0),
  cache_read_tokens  bigint NOT NULL CHECK (cache_read_tokens >= 0),
  cache_write_tokens bigint NOT NULL CHECK (cache_write_tokens >= 0),
  -- What the budget counted for this call: list price, rounded up to a millionth of the currency. Exact, never a float.
  cost               numeric(18, 6) NOT NULL CHECK (cost >= 0),
  currency           text NOT NULL CHECK (currency ~ '^[A-Z]{3}$'),
  -- The calendar month (UTC) the firm's budget counted it in, and whether it was counted: false when the charge was
  -- refused because it would pass the budget. The money was spent either way.
  budget_month       text NOT NULL CHECK (budget_month ~ '^\d{4}-\d{2}$'),
  counted            boolean NOT NULL,
  called_at          timestamptz NOT NULL,
  written_at         timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (firm_id, call_id)
);

CREATE TABLE usage_job_entries (
  firm_id        text NOT NULL,
  correlation_id text NOT NULL,
  proposal_id    text NOT NULL,
  client_id      text NOT NULL,
  month          text NOT NULL CHECK (month ~ '^\d{4}-\d{2}$'),
  written_at     timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (firm_id, correlation_id, proposal_id)
);

CREATE TABLE usage_outcomes (
  firm_id           text NOT NULL,
  correlation_id    text NOT NULL,
  client_id         text,
  outcome           text NOT NULL CHECK (outcome IN ('accepted', 'corrected')),
  -- How many entries the job proposed, and how many of them a person did not accept as proposed.
  entries           int NOT NULL CHECK (entries > 0),
  corrected_entries int NOT NULL CHECK (corrected_entries BETWEEN 0 AND entries),
  -- Minutes from the first approval request that held one of the job's entries to the last decision on them.
  -- Elapsed time, not effort. Null when no request or no decision is on record.
  review_minutes    numeric(12, 2) CHECK (review_minutes IS NULL OR review_minutes >= 0),
  decided_at        timestamptz NOT NULL,
  -- Which definition of "accepted" made this row (src/usage/outcome.ts). A changed definition writes new rows.
  rule              text NOT NULL,
  -- The same outcome computed twice is one row.
  outcome_key       text NOT NULL,
  written_at        timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (firm_id, outcome_key),
  CONSTRAINT outcome_agrees CHECK ((outcome = 'accepted') = (corrected_entries = 0))
);

CREATE INDEX usage_jobs_started ON usage_jobs (started_at);
CREATE INDEX usage_called ON usage (called_at);
CREATE INDEX usage_by_job ON usage (firm_id, correlation_id);
CREATE INDEX usage_outcomes_by_job ON usage_outcomes (firm_id, correlation_id, decided_at);

-- Activation (the founder's rule, 19 December 2026). A client month counts as signed when it is handed over, which
-- the month reaches only after the approval stage (a rejected batch or an expired decision ends it before) and the
-- reviewer's signature (src/month/monthly-close.ts); src/month/end-state.ts calls such a month "signed with N open
-- items". Written by the firm's coordinator from the case file's hand-over (src/usage/outcome.ts monthSigned).
CREATE TABLE usage_months_signed (
  firm_id        text NOT NULL,
  client_id      text NOT NULL,
  month          text NOT NULL CHECK (month ~ '^\d{4}-\d{2}$'),
  -- The month's own job (src/usage/usage.ts monthJobId).
  correlation_id text NOT NULL,
  -- The reviewer's signature, as the case file records it.
  signed_at      timestamptz NOT NULL,
  -- "Signed with N open items" (the founder's step 24 decision): a month signed with open items is signed.
  open_items     int NOT NULL CHECK (open_items >= 0),
  -- Signed by a self-confirmed reviewer (step 24): it counts, and the row says so.
  self_confirmed boolean NOT NULL,
  -- The made-up sample clients (src/sample/template.ts): kept, never counted as a client's month.
  sample         boolean NOT NULL,
  written_at     timestamptz NOT NULL DEFAULT now(),
  -- A month is signed once; the first row stands.
  PRIMARY KEY (firm_id, client_id, month)
);
CREATE INDEX usage_months_signed_at ON usage_months_signed (signed_at);

-- ----- never changed, by anyone -----

CREATE FUNCTION usage_refuse_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'IMMUTABLE: % on % is refused; usage rows are only ever added to', TG_OP, TG_TABLE_NAME
    USING ERRCODE = 'restrict_violation';
END $$;

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['usage_jobs', 'usage', 'usage_job_entries', 'usage_outcomes', 'usage_months_signed'] LOOP
    EXECUTE format('CREATE TRIGGER %I BEFORE UPDATE OR DELETE ON %I FOR EACH ROW EXECUTE FUNCTION usage_refuse_change()', t || '_no_change', t);
    EXECUTE format('CREATE TRIGGER %I BEFORE TRUNCATE ON %I FOR EACH STATEMENT EXECUTE FUNCTION usage_refuse_change()', t || '_no_truncate', t);
  END LOOP;
END $$;

-- ----- the walls, forced, on every table -----

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['usage_jobs', 'usage', 'usage_job_entries', 'usage_outcomes', 'usage_months_signed'] LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', t);
    -- The firm always; the client too when the transaction names one. A row with no client is the firm's own.
    EXECUTE format($p$CREATE POLICY usage_walls ON %I
      USING (firm_id = current_setting('app.firm_id', true)
        AND (coalesce(current_setting('app.client_id', true), '') = '' OR client_id = current_setting('app.client_id', true)))
      WITH CHECK (firm_id = current_setting('app.firm_id', true)
        AND (coalesce(current_setting('app.client_id', true), '') = '' OR client_id = current_setting('app.client_id', true)))$p$, t);
    -- The weekly report reads across firms, and only reads.
    EXECUTE format('CREATE POLICY usage_report_reads ON %I FOR SELECT TO usage_reporter USING (true)', t);
  END LOOP;
END $$;

GRANT SELECT, INSERT ON usage_jobs, usage, usage_job_entries, usage_outcomes, usage_months_signed TO ledger_app;
GRANT SELECT ON usage_jobs, usage, usage_job_entries, usage_outcomes, usage_months_signed TO usage_reporter;

-- ----- activation: the founder's definition (19 December 2026) -----

-- Chosen by the founder from four options Claude offered: "First month signed". A firm is activated when its first
-- client month is prepared, approved and signed by its reviewer. A month signed with open items counts, and so does
-- a self-confirmed reviewer's signature. A made-up sample client's month never counts.
-- Swappable on purpose: to change the definition, replace these two functions (CREATE OR REPLACE) in a new part, and
-- write the change in venture/docs/metrics.md. The weekly report reads the rule's words from the first.
CREATE FUNCTION usage_activation_rule() RETURNS text
  LANGUAGE sql STABLE AS $$ SELECT 'first client month signed (founder, 19 December 2026; a month signed with open items counts, and so does a self-confirmed reviewer''s signature)'::text $$;
-- The firms whose first signed client month was signed in [from_at, to_at): newly activated in that window.
CREATE FUNCTION usage_activated_firms(from_at timestamptz, to_at timestamptz) RETURNS SETOF text
  LANGUAGE sql STABLE AS $$
    SELECT firm_id FROM usage_months_signed WHERE NOT sample
    GROUP BY firm_id HAVING min(signed_at) >= from_at AND min(signed_at) < to_at $$;
GRANT EXECUTE ON FUNCTION usage_activation_rule() TO usage_reporter;
GRANT EXECUTE ON FUNCTION usage_activated_firms(timestamptz, timestamptz) TO usage_reporter;

-- Assumed by Claude:
-- - Step 25's part has not been run on the dev branch yet, so the signed-months table and the founder's activation
--   rule join this part rather than a part of their own. Once it has been run anywhere real, a change is a new part.
-- - The sample's two client IDs are fixed (src/sample/template.ts); the coordinator marks their months as samples.
-- - "usage" is a non-reserved word in PostgreSQL, so it can name a table; checked on PostgreSQL 17 in the tests.
-- - Cost is in US dollars because src/prices.ts holds US list prices; the column takes any three-letter code.
-- - Six decimal places is the budget's own unit (src/month/budget.ts counts millionths of a dollar).
-- - A row with no client is visible only in the firm's own transaction (no client named), never in one that names a client.
-- - The owner that runs this may grant itself usage_reporter WITH SET TRUE (Neon's owner made the role, so it holds ADMIN on it).
