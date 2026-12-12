-- Step 17 v2 spike: the database guards the redesigned core relies on.
-- Made-up data only. Plain Postgres 16 (Neon runs the same engine).
-- Roles: ld_owner owns the tables; ld_app is what the Worker connects as (not owner, no BYPASSRLS).
\set ON_ERROR_STOP 0
\pset footer off
DROP SCHEMA IF EXISTS ld CASCADE; DROP ROLE IF EXISTS ld_app; DROP ROLE IF EXISTS ld_owner;
CREATE ROLE ld_owner NOLOGIN; CREATE ROLE ld_app NOLOGIN;
CREATE SCHEMA ld AUTHORIZATION ld_owner;
SET ROLE ld_owner;

-- Better Auth's tables, simplified. A firm's accountant is simply a member (role reviewer) of each
-- client company they work on: no separate assignment table.
CREATE TABLE ld.companies (id text PRIMARY KEY, framework text NOT NULL DEFAULT 'us_gaap', ledger_adapter text NOT NULL DEFAULT 'native-neon', currency char(3) NOT NULL DEFAULT 'USD');
CREATE TABLE ld.members (org_id text REFERENCES ld.companies, user_id text, role text CHECK (role IN ('owner','reviewer','viewer')), PRIMARY KEY (org_id, user_id));

CREATE FUNCTION ld.my_role(p_company text) RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ld AS $$
  SELECT role FROM members WHERE org_id = p_company AND user_id = current_setting('app.user_id', true) $$;
CREATE FUNCTION ld.in_company(p_company text) RETURNS boolean LANGUAGE sql STABLE AS $$
  SELECT p_company = current_setting('app.company_id', true) AND ld.my_role(p_company) IS NOT NULL $$;

-- Periods: one row per company-month, with a status the close moves forward.
CREATE TABLE ld.periods (company_id text REFERENCES ld.companies, month text, status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','in_review','locked')), PRIMARY KEY (company_id, month));

-- DSoR evidence: the decision before any answer; the intent before any side effect.
CREATE TABLE ld.dsor_decisions (id bigserial PRIMARY KEY, company_id text NOT NULL, operation text NOT NULL, outcome text NOT NULL CHECK (outcome IN ('ALLOW','DENY','REQUIRE_APPROVAL')), reason text, at timestamptz DEFAULT now());
CREATE TABLE ld.dsor_intents (id bigserial PRIMARY KEY, company_id text NOT NULL, decision_id bigint NOT NULL REFERENCES ld.dsor_decisions, idempotency_key text NOT NULL, payload_hash text NOT NULL,
  outcome text CHECK (outcome IN ('COMMITTED','FAILED')), UNIQUE (company_id, idempotency_key));
CREATE VIEW ld.dsor_intent_state AS SELECT id, company_id, idempotency_key, COALESCE(outcome, 'OUTCOME_UNKNOWN') AS state FROM ld.dsor_intents;

-- The native ledger: an entry cannot exist without an intent (structurally "intent before side effect").
CREATE TABLE ld.entries (id bigserial PRIMARY KEY, company_id text NOT NULL, month text NOT NULL, intent_id bigint NOT NULL UNIQUE REFERENCES ld.dsor_intents, posted_by text NOT NULL, rule_id text NOT NULL, rulebook_version text NOT NULL, memo text,
  FOREIGN KEY (company_id, month) REFERENCES ld.periods);
CREATE TABLE ld.entry_lines (entry_id bigint REFERENCES ld.entries ON DELETE CASCADE, company_id text NOT NULL, account text NOT NULL, amount_cents bigint NOT NULL, currency char(3) NOT NULL);
-- An entry must balance (debits = credits) when its transaction commits.
CREATE FUNCTION ld.check_balanced() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN IF (SELECT COALESCE(sum(amount_cents),0) FROM ld.entry_lines WHERE entry_id = NEW.entry_id) <> 0 THEN
  RAISE EXCEPTION 'entry % does not balance', NEW.entry_id; END IF; RETURN NULL; END $$;
CREATE CONSTRAINT TRIGGER entry_balances AFTER INSERT OR UPDATE ON ld.entry_lines DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION ld.check_balanced();
-- No entry into a period that is not open; the period row is share-locked so a status change waits.
CREATE FUNCTION ld.check_period_open() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = ld AS $$
DECLARE s text; BEGIN SELECT status INTO s FROM periods WHERE company_id = NEW.company_id AND month = NEW.month FOR SHARE;
  IF s IS DISTINCT FROM 'open' THEN RAISE EXCEPTION 'period %/% is %, not open', NEW.company_id, NEW.month, COALESCE(s,'missing'); END IF; RETURN NEW; END $$;
CREATE TRIGGER entry_period_open BEFORE INSERT ON ld.entries FOR EACH ROW EXECUTE FUNCTION ld.check_period_open();

-- SSoR: append-only case file. Origin is assigned by the server function, never by the caller.
CREATE TABLE ld.case_records (id bigserial PRIMARY KEY, company_id text NOT NULL, matter text NOT NULL, kind text NOT NULL, origin text NOT NULL CHECK (origin IN ('observed','confirmed','reported','inferred')),
  body text NOT NULL, valid_at timestamptz NOT NULL, recorded_at timestamptz NOT NULL DEFAULT now(), supersedes bigint REFERENCES ld.case_records);
CREATE FUNCTION ld.no_change() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'case records are append-only: write a new record that supersedes this one'; END $$;
CREATE TRIGGER case_records_append_only BEFORE UPDATE OR DELETE ON ld.case_records FOR EACH ROW EXECUTE FUNCTION ld.no_change();

-- Outbox, written in the same transaction as the change it announces.
CREATE TABLE ld.outbox (id bigserial PRIMARY KEY, company_id text NOT NULL, event text NOT NULL, ref bigint);

-- Forced RLS on every company table; writes also need the right role.
DO $$ DECLARE t text; BEGIN FOREACH t IN ARRAY ARRAY['periods','dsor_decisions','dsor_intents','entries','entry_lines','case_records','outbox'] LOOP
  EXECUTE format('ALTER TABLE ld.%I ENABLE ROW LEVEL SECURITY; ALTER TABLE ld.%I FORCE ROW LEVEL SECURITY;', t, t);
  EXECUTE format('CREATE POLICY wall_read ON ld.%I FOR SELECT USING (ld.in_company(company_id));', t);
  EXECUTE format('CREATE POLICY wall_write ON ld.%I FOR INSERT WITH CHECK (ld.in_company(company_id) AND ld.my_role(company_id) IN (''owner'',''reviewer''));', t);
END LOOP; END $$;
-- Period status changes only through the door's functions (they run as the table owner); the app role has no UPDATE right on periods.
CREATE POLICY wall_update ON ld.periods FOR UPDATE USING (ld.in_company(company_id));
CREATE POLICY wall_update ON ld.dsor_intents FOR UPDATE USING (ld.in_company(company_id));
GRANT USAGE ON SCHEMA ld TO ld_app;
GRANT SELECT, INSERT ON ALL TABLES IN SCHEMA ld TO ld_app; GRANT UPDATE ON ld.dsor_intents TO ld_app;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA ld TO ld_app; GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA ld TO ld_app;

-- Approving a close: only a reviewer who posted nothing in the month (rulebook 0.3.1, D5.3).
CREATE FUNCTION ld.approve_close(p_month text) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = ld AS $$
DECLARE c text := current_setting('app.company_id', true); u text := current_setting('app.user_id', true); BEGIN
  IF my_role(c) IS DISTINCT FROM 'reviewer' THEN INSERT INTO dsor_decisions (company_id, operation, outcome, reason) VALUES (c, 'close.approve', 'DENY', 'not the reviewer'); RETURN 'DENY: not the reviewer'; END IF;
  IF EXISTS (SELECT 1 FROM entries WHERE company_id = c AND month = p_month AND posted_by = u) THEN
    INSERT INTO dsor_decisions (company_id, operation, outcome, reason) VALUES (c, 'close.approve', 'DENY', 'reviewer posted in this month'); RETURN 'DENY: reviewer posted in this month'; END IF;
  INSERT INTO dsor_decisions (company_id, operation, outcome, reason) VALUES (c, 'close.approve', 'ALLOW', NULL);
  UPDATE periods SET status = 'locked' WHERE company_id = c AND month = p_month AND status = 'in_review';
  IF NOT FOUND THEN RETURN 'DENY: period not in review'; END IF; RETURN 'ALLOW: locked'; END $$;
GRANT EXECUTE ON FUNCTION ld.approve_close(text) TO ld_app;

-- Posting through the door: decision, then intent (idempotency claim), then the entry and the outbox row, all in one transaction.
CREATE FUNCTION ld.post_entry(p_key text, p_month text, p_rule text, p_debit text, p_credit text, p_cents bigint) RETURNS text LANGUAGE plpgsql SET search_path = ld AS $$
DECLARE c text := current_setting('app.company_id', true); u text := current_setting('app.user_id', true); d bigint; i bigint; prior text; BEGIN
  SELECT state INTO prior FROM dsor_intent_state WHERE company_id = c AND idempotency_key = p_key;
  IF prior IS NOT NULL THEN RETURN 'REPLAY: ' || prior; END IF;
  INSERT INTO dsor_decisions (company_id, operation, outcome) VALUES (c, 'entry.post', 'ALLOW') RETURNING id INTO d;
  INSERT INTO dsor_intents (company_id, decision_id, idempotency_key, payload_hash) VALUES (c, d, p_key, md5(p_month||p_rule||p_debit||p_credit||p_cents)) RETURNING id INTO i;
  INSERT INTO entries (company_id, month, intent_id, posted_by, rule_id, rulebook_version) VALUES (c, p_month, i, u, p_rule, 'v1') RETURNING id INTO i;
  INSERT INTO entry_lines VALUES (i, c, p_debit, p_cents, 'USD'), (i, c, p_credit, -p_cents, 'USD');
  INSERT INTO outbox (company_id, event, ref) VALUES (c, 'entry.posted', i);
  UPDATE dsor_intents SET outcome = 'COMMITTED' WHERE company_id = c AND idempotency_key = p_key;
  RETURN 'COMMITTED'; END $$;
GRANT EXECUTE ON FUNCTION ld.post_entry(text,text,text,text,text,bigint) TO ld_app;
RESET ROLE;

INSERT INTO ld.companies (id) VALUES ('co_a'),('co_b');
-- u_acct is a firm's accountant: reviewer in both A and B. u_owner_a owns A. u_view is a viewer in A. u_prep is the AI preparer's service user in A.
INSERT INTO ld.members VALUES ('co_a','u_owner_a','owner'),('co_a','u_acct','reviewer'),('co_b','u_acct','reviewer'),('co_a','u_view','viewer'),('co_a','u_prep','owner'),('co_a','u_rev2','reviewer');
INSERT INTO ld.periods VALUES ('co_a','2026-11','open'),('co_b','2026-11','open'),('co_a','2026-10','locked');
