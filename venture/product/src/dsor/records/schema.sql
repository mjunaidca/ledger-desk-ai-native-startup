-- The door's own records: who may do what, and everything the door decided, proposed, approved,
-- intended and posted. They sit beside our own ledger (adapters/native/schema.sql) and follow the
-- same rules.
--
-- Every table carries the firm, and row-level security is forced on all of them: a transaction
-- sees only the firm it was opened for. The app connects as ledger_app, which owns nothing, has no
-- BYPASSRLS, and can only read and insert. Nothing here is ever updated or deleted: a change of
-- state is a new row (a transition, an outcome, a mark), and the current state is read from them.
--
-- The second wall (the client) is checked by the door on every call against door_assignments,
-- which the app can read and cannot write.

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'ledger_app') THEN
    CREATE ROLE ledger_app NOLOGIN NOBYPASSRLS;
  END IF;
END $$;

-- One counter for every record, so records sort in the order they were written.
CREATE SEQUENCE door_seq;

-- ----- the firm's set-up: written by the owner (from sign-in, step 20), read by the app -----

CREATE TABLE door_firms (
  firm_id         text PRIMARY KEY,
  exception_limit text NOT NULL CHECK (exception_limit ~ '^\d+\.\d{2}$')
);

CREATE TABLE door_members (
  firm_id  text NOT NULL REFERENCES door_firms (firm_id),
  user_id  text NOT NULL,
  -- The firm's admin is added with sign-in (step 20); the door knows two roles today.
  role     text NOT NULL CHECK (role IN ('reviewer', 'preparer')),
  kind     text NOT NULL CHECK (kind IN ('human', 'ai')),
  -- The order the firm listed its people in.
  position int  NOT NULL,
  PRIMARY KEY (firm_id, user_id),
  -- The AI is always a preparer, never a reviewer or an admin.
  CHECK (kind = 'human' OR role = 'preparer')
);

CREATE TABLE door_clients (
  firm_id   text NOT NULL REFERENCES door_firms (firm_id),
  client_id text NOT NULL,
  settings  jsonb NOT NULL,
  PRIMARY KEY (firm_id, client_id)
);

CREATE TABLE door_assignments (
  firm_id   text NOT NULL,
  user_id   text NOT NULL,
  client_id text NOT NULL,
  PRIMARY KEY (firm_id, user_id, client_id),
  FOREIGN KEY (firm_id, user_id) REFERENCES door_members (firm_id, user_id),
  FOREIGN KEY (firm_id, client_id) REFERENCES door_clients (firm_id, client_id)
);

-- ----- the records: insert only -----

CREATE TABLE door_decisions (
  decision_id text PRIMARY KEY,
  n           bigint NOT NULL UNIQUE,
  firm_id     text NOT NULL,
  client_id   text,
  body        jsonb NOT NULL,
  written_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE door_proposals (
  proposal_id  text PRIMARY KEY,
  n            bigint NOT NULL UNIQUE,
  firm_id      text NOT NULL,
  client_id    text NOT NULL,
  month        text NOT NULL CHECK (month ~ '^\d{4}-\d{2}$'),
  prepared_by  text NOT NULL,
  payload_hash text NOT NULL,
  -- What the entry is about, when only one entry about it may wait at a time.
  subject      text,
  body         jsonb NOT NULL,
  FOREIGN KEY (firm_id, client_id) REFERENCES door_clients (firm_id, client_id)
);

-- One key once, for each caller and operation. The same key again finds the first entry.
CREATE TABLE door_keys (
  firm_id      text NOT NULL,
  client_id    text NOT NULL,
  caller_id    text NOT NULL,
  operation    text NOT NULL,
  key          text NOT NULL,
  payload_hash text NOT NULL,
  proposal_id  text NOT NULL REFERENCES door_proposals (proposal_id),
  PRIMARY KEY (firm_id, client_id, caller_id, operation, key)
);

-- An entry's state is its last transition. Two writers moving one entry at the same moment both
-- try the same step number, and the primary key lets only one of them in.
CREATE TABLE door_transitions (
  proposal_id text NOT NULL REFERENCES door_proposals (proposal_id),
  step        int  NOT NULL CHECK (step >= 1),
  firm_id     text NOT NULL,
  from_state  text NOT NULL,
  to_state    text NOT NULL,
  actor       text NOT NULL,
  cause       text NOT NULL,
  result      jsonb,
  written_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (proposal_id, step)
);

CREATE TABLE door_approvals (
  n           bigint PRIMARY KEY,
  proposal_id text NOT NULL REFERENCES door_proposals (proposal_id),
  firm_id     text NOT NULL,
  approver_id text NOT NULL,
  body        jsonb NOT NULL
);

CREATE TABLE door_intents (
  intent_id   text PRIMARY KEY,
  n           bigint NOT NULL UNIQUE,
  firm_id     text NOT NULL,
  proposal_id text NOT NULL REFERENCES door_proposals (proposal_id),
  body        jsonb NOT NULL
);

-- The outcome of an intent, written once. An intent with no row here reads OUTCOME_UNKNOWN.
CREATE TABLE door_intent_outcomes (
  intent_id text PRIMARY KEY REFERENCES door_intents (intent_id),
  firm_id   text NOT NULL,
  outcome   text NOT NULL CHECK (outcome IN ('COMMITTED', 'FAILED')),
  written_at timestamptz NOT NULL DEFAULT now()
);

-- A reviewer's confirmation of an export ('source') or of its column mapping ('mapping').
CREATE TABLE door_confirmations (
  firm_id     text NOT NULL,
  kind        text NOT NULL CHECK (kind IN ('source', 'mapping')),
  client_id   text NOT NULL,
  month       text NOT NULL DEFAULT '',
  fingerprint text NOT NULL,
  confirmed_by text NOT NULL,
  written_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (firm_id, kind, client_id, month, fingerprint)
);

CREATE TABLE door_documents (
  document_id text PRIMARY KEY,
  n           bigint NOT NULL UNIQUE,
  firm_id     text NOT NULL,
  client_id   text NOT NULL,
  sha256      text NOT NULL CHECK (sha256 ~ '^[0-9a-f]{64}$'),
  name        text NOT NULL
);

-- The entry a document was first used as evidence for. Written once.
CREATE TABLE door_document_uses (
  document_id text PRIMARY KEY REFERENCES door_documents (document_id),
  firm_id     text NOT NULL,
  proposal_id text NOT NULL
);

CREATE TABLE door_workpapers (
  workpaper_id text PRIMARY KEY,
  n            bigint NOT NULL UNIQUE,
  firm_id      text NOT NULL,
  client_id    text NOT NULL,
  month        text NOT NULL,
  body         jsonb NOT NULL
);

-- The only two things that can happen to a workpaper after it is saved, each once.
CREATE TABLE door_workpaper_marks (
  workpaper_id text NOT NULL REFERENCES door_workpapers (workpaper_id),
  kind         text NOT NULL CHECK (kind IN ('books_moved', 'signed')),
  firm_id      text NOT NULL,
  by           text,
  at           text,
  PRIMARY KEY (workpaper_id, kind)
);

-- ----- never changed, by anyone -----

CREATE FUNCTION door_refuse_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'IMMUTABLE: % on % is refused; the door''s records are only ever added to', TG_OP, TG_TABLE_NAME
    USING ERRCODE = 'restrict_violation';
END $$;

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['door_decisions', 'door_proposals', 'door_keys', 'door_transitions', 'door_approvals', 'door_intents', 'door_intent_outcomes', 'door_confirmations', 'door_documents', 'door_document_uses', 'door_workpapers', 'door_workpaper_marks'] LOOP
    EXECUTE format('CREATE TRIGGER %I BEFORE UPDATE OR DELETE ON %I FOR EACH ROW EXECUTE FUNCTION door_refuse_change()', t || '_no_change', t);
    EXECUTE format('CREATE TRIGGER %I BEFORE TRUNCATE ON %I FOR EACH STATEMENT EXECUTE FUNCTION door_refuse_change()', t || '_no_truncate', t);
  END LOOP;
END $$;

-- ----- the first wall, forced, on every table -----

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['door_firms', 'door_members', 'door_clients', 'door_assignments', 'door_decisions', 'door_proposals', 'door_keys', 'door_transitions', 'door_approvals', 'door_intents', 'door_intent_outcomes', 'door_confirmations', 'door_documents', 'door_document_uses', 'door_workpapers', 'door_workpaper_marks'] LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', t);
    EXECUTE format($p$CREATE POLICY firm_wall ON %I
      USING (firm_id = current_setting('app.firm_id', true))
      WITH CHECK (firm_id = current_setting('app.firm_id', true))$p$, t);
  END LOOP;
END $$;

GRANT USAGE ON SEQUENCE door_seq TO ledger_app;
GRANT SELECT ON door_firms, door_members, door_clients, door_assignments TO ledger_app;
GRANT SELECT, INSERT ON door_decisions, door_proposals, door_keys, door_transitions, door_approvals, door_intents, door_intent_outcomes, door_confirmations, door_documents, door_document_uses, door_workpapers, door_workpaper_marks TO ledger_app;
