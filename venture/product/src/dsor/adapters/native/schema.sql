-- Our own ledger, for a client with no books system. Built by us (decision log, 12 December 2026),
-- borrowing four ideas every serious open-source ledger shares: entries never change, a correction
-- is a reversing entry, a key makes a post safe to repeat, and a closed period refuses posts.
--
-- Every table carries the firm and the client, and row-level security is forced on all of them.
-- The app connects as ledger_app, which owns nothing, has no BYPASSRLS, and can only read and insert.
-- Balances are never stored: they are summed from the lines, so they cannot drift.

CREATE TABLE ledger_accounts (
  firm_id      text NOT NULL,
  client_id    text NOT NULL,
  code         text NOT NULL,
  name         text NOT NULL,
  currency     text NOT NULL,
  -- Set on the receivables and payables control accounts, so their lines open items by party.
  control_kind text CHECK (control_kind IN ('receivable', 'payable')),
  PRIMARY KEY (firm_id, client_id, code)
);

CREATE TABLE ledger_periods (
  firm_id   text NOT NULL,
  client_id text NOT NULL,
  month     text NOT NULL CHECK (month ~ '^\d{4}-\d{2}$'),
  status    text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed')),
  PRIMARY KEY (firm_id, client_id, month)
);

CREATE TABLE ledger_entries (
  entry_id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  firm_id          text NOT NULL,
  client_id        text NOT NULL,
  month            text NOT NULL,
  entry_date       date NOT NULL,
  memo             text NOT NULL,
  currency         text NOT NULL,
  vendor           text,
  idempotency_key  text NOT NULL,
  payload_hash     text NOT NULL,
  rule_id          text NOT NULL,
  rulebook_version text NOT NULL,
  reverses         uuid REFERENCES ledger_entries (entry_id),
  posted_at        timestamptz NOT NULL DEFAULT now(),
  -- One key once for each client. The same key again finds the first entry.
  UNIQUE (firm_id, client_id, idempotency_key),
  -- An entry can be reversed once.
  UNIQUE (reverses),
  FOREIGN KEY (firm_id, client_id, month) REFERENCES ledger_periods (firm_id, client_id, month),
  CHECK (to_char(entry_date, 'YYYY-MM') = month)
);

CREATE TABLE ledger_lines (
  entry_id  uuid NOT NULL REFERENCES ledger_entries (entry_id),
  line_no   int  NOT NULL,
  firm_id   text NOT NULL,
  client_id text NOT NULL,
  account   text NOT NULL,
  -- A debit is positive and a credit is negative. Exact, to the cent.
  amount    numeric(18, 2) NOT NULL CHECK (amount <> 0),
  line_ref  text,
  memo      text,
  cleared   boolean,
  PRIMARY KEY (entry_id, line_no),
  FOREIGN KEY (firm_id, client_id, account) REFERENCES ledger_accounts (firm_id, client_id, code)
);

-- Who owes the client and whom the client owes, by party: what the aging lists are read from.
CREATE TABLE ledger_open_items (
  item_id   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  firm_id   text NOT NULL,
  client_id text NOT NULL,
  kind      text NOT NULL CHECK (kind IN ('receivable', 'payable')),
  party     text NOT NULL,
  amount    numeric(18, 2) NOT NULL,
  doc_date  date NOT NULL,
  entry_id  uuid REFERENCES ledger_entries (entry_id)
);

CREATE TABLE ledger_documents (
  document_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  firm_id     text NOT NULL,
  client_id   text NOT NULL,
  name        text NOT NULL,
  media_type  text NOT NULL,
  sha256      text NOT NULL CHECK (sha256 ~ '^[0-9a-f]{64}$')
);

-- Guard 1: a posted entry, its lines, an open item and a document are never changed or deleted.
-- This holds for every role, the owner included.
CREATE FUNCTION ledger_refuse_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'IMMUTABLE: % on % is refused; a correction is a new entry that reverses the old one', TG_OP, TG_TABLE_NAME
    USING ERRCODE = 'restrict_violation';
END $$;
CREATE TRIGGER ledger_entries_no_change    BEFORE UPDATE OR DELETE ON ledger_entries    FOR EACH ROW EXECUTE FUNCTION ledger_refuse_change();
CREATE TRIGGER ledger_lines_no_change      BEFORE UPDATE OR DELETE ON ledger_lines      FOR EACH ROW EXECUTE FUNCTION ledger_refuse_change();
CREATE TRIGGER ledger_open_items_no_change BEFORE UPDATE OR DELETE ON ledger_open_items FOR EACH ROW EXECUTE FUNCTION ledger_refuse_change();
CREATE TRIGGER ledger_documents_no_change  BEFORE UPDATE OR DELETE ON ledger_documents  FOR EACH ROW EXECUTE FUNCTION ledger_refuse_change();
CREATE TRIGGER ledger_entries_no_truncate    BEFORE TRUNCATE ON ledger_entries    FOR EACH STATEMENT EXECUTE FUNCTION ledger_refuse_change();
CREATE TRIGGER ledger_lines_no_truncate      BEFORE TRUNCATE ON ledger_lines      FOR EACH STATEMENT EXECUTE FUNCTION ledger_refuse_change();

-- Guard 2: a post into a month that is not open is refused. The lock on the period row makes a
-- post and a close of the same month wait for each other (two writers at the same moment).
-- The lock needs a right the app's role does not have, so this one function runs as the tables'
-- owner (SECURITY DEFINER). The walls still apply to it, because row-level security is forced.
CREATE FUNCTION ledger_check_period() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, public AS $$
DECLARE s text;
BEGIN
  SELECT status INTO s FROM ledger_periods
   WHERE firm_id = NEW.firm_id AND client_id = NEW.client_id AND month = NEW.month FOR SHARE;
  IF s IS DISTINCT FROM 'open' THEN
    RAISE EXCEPTION 'PERIOD_CLOSED: the month % is not open', NEW.month USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER ledger_entries_period BEFORE INSERT ON ledger_entries FOR EACH ROW EXECUTE FUNCTION ledger_check_period();

-- Guard 3: when the transaction commits, every entry in it has at least two lines, they sum to
-- zero, and each line sits in the entry's own firm and client.
CREATE FUNCTION ledger_check_balanced() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE e uuid := NEW.entry_id; n int; total numeric; strays int;
BEGIN
  SELECT count(*), coalesce(sum(l.amount), 0),
         count(*) FILTER (WHERE l.firm_id <> x.firm_id OR l.client_id <> x.client_id)
    INTO n, total, strays
    FROM ledger_entries x LEFT JOIN ledger_lines l ON l.entry_id = x.entry_id
   WHERE x.entry_id = e GROUP BY x.entry_id;
  IF n < 2 OR total <> 0 THEN
    RAISE EXCEPTION 'UNBALANCED: entry % has % line(s) summing to %', e, n, total USING ERRCODE = 'check_violation';
  END IF;
  IF strays > 0 THEN
    RAISE EXCEPTION 'CROSS_CLIENT: entry % has a line outside its own firm and client', e USING ERRCODE = 'check_violation';
  END IF;
  RETURN NULL;
END $$;
CREATE CONSTRAINT TRIGGER ledger_entries_balanced AFTER INSERT ON ledger_entries DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION ledger_check_balanced();
CREATE CONSTRAINT TRIGGER ledger_lines_balanced   AFTER INSERT ON ledger_lines   DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION ledger_check_balanced();

-- Guard 4: a reversal is the exact opposite of the entry it reverses, for the same client.
CREATE FUNCTION ledger_check_reversal() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE bad int;
BEGIN
  IF NEW.reverses IS NULL THEN RETURN NULL; END IF;
  SELECT count(*) INTO bad FROM (
    SELECT account, sum(amount) AS net FROM ledger_lines
     WHERE entry_id IN (NEW.entry_id, NEW.reverses) GROUP BY account
  ) t WHERE net <> 0;
  IF bad > 0 OR NOT EXISTS (SELECT 1 FROM ledger_entries o WHERE o.entry_id = NEW.reverses AND o.firm_id = NEW.firm_id AND o.client_id = NEW.client_id) THEN
    RAISE EXCEPTION 'BAD_REVERSAL: entry % is not the exact opposite of the entry it reverses', NEW.entry_id USING ERRCODE = 'check_violation';
  END IF;
  RETURN NULL;
END $$;
CREATE CONSTRAINT TRIGGER ledger_entries_reversal AFTER INSERT ON ledger_entries DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION ledger_check_reversal();

-- Guard 5: both walls. The firm and the client are set for each transaction with
-- set_config(..., true); a transaction that has not set them sees nothing and can insert nothing.
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['ledger_accounts', 'ledger_periods', 'ledger_entries', 'ledger_lines', 'ledger_open_items', 'ledger_documents'] LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', t);
    EXECUTE format($p$CREATE POLICY two_walls ON %I
      USING (firm_id = current_setting('app.firm_id', true) AND client_id = current_setting('app.client_id', true))
      WITH CHECK (firm_id = current_setting('app.firm_id', true) AND client_id = current_setting('app.client_id', true))$p$, t);
  END LOOP;
END $$;

-- Guard 6: the app's role can read and insert, and nothing else.
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'ledger_app') THEN
    CREATE ROLE ledger_app NOLOGIN NOBYPASSRLS;
  END IF;
END $$;
GRANT SELECT ON ledger_accounts, ledger_periods TO ledger_app;
GRANT SELECT, INSERT ON ledger_entries, ledger_lines, ledger_open_items, ledger_documents TO ledger_app;
