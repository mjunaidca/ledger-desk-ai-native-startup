-- Version 3 guards, tested in plain Postgres on made-up data (12 December 2026).
-- Two walls (firm, then assigned client), approval that matches the exact entry,
-- one post per entry, segregation by month (rulebook 0.3.1), figure labels, spreadsheet books never posted to.
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='app') THEN CREATE ROLE app NOLOGIN; END IF; END $$;
CREATE FUNCTION cur_firm() RETURNS text LANGUAGE sql STABLE AS $$ SELECT current_setting('app.firm_id', true) $$;
CREATE FUNCTION cur_user() RETURNS text LANGUAGE sql STABLE AS $$ SELECT current_setting('app.user_id', true) $$;

CREATE TABLE members     (firm_id text, user_id text, role text CHECK (role IN ('admin','reviewer','preparer','ai')), PRIMARY KEY (firm_id, user_id));
CREATE TABLE clients     (firm_id text, client_id text PRIMARY KEY, ledger text CHECK (ledger IN ('quickbooks','spreadsheet')));
CREATE TABLE assignments (firm_id text, client_id text REFERENCES clients, user_id text, PRIMARY KEY (client_id, user_id));
CREATE TABLE proposals   (id serial PRIMARY KEY, firm_id text, client_id text REFERENCES clients, month text, prepared_by text, payload_hash text NOT NULL);
CREATE TABLE exceptions  (id serial PRIMARY KEY, firm_id text, client_id text REFERENCES clients, month text, status text DEFAULT 'open' CHECK (status IN ('open','decided')));
CREATE TABLE approvals   (id serial PRIMARY KEY, firm_id text, client_id text REFERENCES clients, proposal_id int REFERENCES proposals, approved_by text, payload_hash text);
CREATE TABLE posts       (id serial PRIMARY KEY, firm_id text, client_id text REFERENCES clients, proposal_id int UNIQUE REFERENCES proposals,
                          approval_id int NOT NULL REFERENCES approvals, payload_hash text NOT NULL, idempotency_key text NOT NULL, UNIQUE (client_id, idempotency_key));
CREATE TABLE workpapers  (id serial PRIMARY KEY, firm_id text, client_id text REFERENCES clients, month text, signed_by text);
CREATE TABLE figures     (id serial PRIMARY KEY, firm_id text, client_id text REFERENCES clients, workpaper_id int REFERENCES workpapers,
                          origin text CHECK (origin IN ('observed','reported','confirmed','inferred')));

-- Wall 1: the firm, from the session. Wall 2: the client, from the person's assignments.
ALTER TABLE members ENABLE ROW LEVEL SECURITY;      ALTER TABLE members FORCE ROW LEVEL SECURITY;
ALTER TABLE assignments ENABLE ROW LEVEL SECURITY;  ALTER TABLE assignments FORCE ROW LEVEL SECURITY;
CREATE POLICY firm_wall ON members     USING (firm_id = cur_firm());
CREATE POLICY firm_wall ON assignments USING (firm_id = cur_firm());
DO $$ DECLARE t text; BEGIN
  FOREACH t IN ARRAY ARRAY['clients','proposals','exceptions','approvals','posts','workpapers','figures'] LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY; ALTER TABLE %I FORCE ROW LEVEL SECURITY;', t, t);
    EXECUTE format($p$CREATE POLICY two_walls ON %I
      USING      (firm_id = cur_firm() AND client_id IN (SELECT client_id FROM assignments WHERE user_id = cur_user()))
      WITH CHECK (firm_id = cur_firm() AND client_id IN (SELECT client_id FROM assignments WHERE user_id = cur_user()))$p$, t);
  END LOOP; END $$;

-- The app role owns nothing, cannot change assignments or members, and cannot update or delete what it wrote.
GRANT SELECT ON members, assignments, clients TO app;
GRANT SELECT, INSERT ON proposals, exceptions, approvals, posts, figures, workpapers TO app;
GRANT UPDATE (signed_by) ON workpapers TO app;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO app;

-- An approval: by a reviewer, who is the signed-in person, who prepared no entry in that client's month (0.3.1).
CREATE FUNCTION guard_approval() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE p proposals; BEGIN
  SELECT * INTO p FROM proposals WHERE id = NEW.proposal_id AND client_id = NEW.client_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'no such entry for this client'; END IF;
  IF NEW.approved_by IS DISTINCT FROM cur_user() THEN RAISE EXCEPTION 'approver is not the signed-in person'; END IF;
  IF NOT EXISTS (SELECT 1 FROM members WHERE firm_id = NEW.firm_id AND user_id = NEW.approved_by AND role = 'reviewer') THEN
    RAISE EXCEPTION 'only a reviewer approves'; END IF;
  IF EXISTS (SELECT 1 FROM proposals WHERE client_id = p.client_id AND month = p.month AND prepared_by = NEW.approved_by) THEN
    RAISE EXCEPTION 'reviewer prepared an entry in this month (0.3.1)'; END IF;
  NEW.payload_hash := p.payload_hash;  -- the approval is bound to the exact entry
  RETURN NEW; END $$;
CREATE TRIGGER guard_approval BEFORE INSERT ON approvals FOR EACH ROW EXECUTE FUNCTION guard_approval();

-- A post: only with an approval for this entry whose fingerprint matches; never for spreadsheet books.
CREATE FUNCTION guard_post() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE a approvals; BEGIN
  IF (SELECT ledger FROM clients WHERE client_id = NEW.client_id) = 'spreadsheet' THEN
    RAISE EXCEPTION 'spreadsheet books are read and prove only'; END IF;
  SELECT * INTO a FROM approvals WHERE id = NEW.approval_id AND proposal_id = NEW.proposal_id AND client_id = NEW.client_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'no approval for this entry'; END IF;
  IF a.payload_hash IS DISTINCT FROM NEW.payload_hash THEN RAISE EXCEPTION 'approval does not match the entry'; END IF;
  RETURN NEW; END $$;
CREATE TRIGGER guard_post BEFORE INSERT ON posts FOR EACH ROW EXECUTE FUNCTION guard_post();

-- A signature: by a reviewer, every figure observed or confirmed, no open exception in the month.
CREATE FUNCTION guard_sign() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.signed_by IS NULL THEN RETURN NEW; END IF;
  IF NEW.signed_by IS DISTINCT FROM cur_user() OR NOT EXISTS (SELECT 1 FROM members WHERE firm_id = NEW.firm_id AND user_id = NEW.signed_by AND role = 'reviewer') THEN
    RAISE EXCEPTION 'only the signed-in reviewer signs'; END IF;
  IF EXISTS (SELECT 1 FROM figures WHERE workpaper_id = NEW.id AND origin NOT IN ('observed','confirmed')) THEN
    RAISE EXCEPTION 'a reported or inferred figure cannot be signed'; END IF;
  IF EXISTS (SELECT 1 FROM exceptions WHERE client_id = NEW.client_id AND month = NEW.month AND status = 'open') THEN
    RAISE EXCEPTION 'an exception is still open'; END IF;
  RETURN NEW; END $$;
CREATE TRIGGER guard_sign BEFORE UPDATE ON workpapers FOR EACH ROW EXECUTE FUNCTION guard_sign();

-- Made-up data: two firms; firm A has two QuickBooks clients and one spreadsheet client.
INSERT INTO members VALUES ('A','rev1','reviewer'),('A','rev2','reviewer'),('A','prep1','preparer'),('A','ai:c1','ai'),('A','ai:c3','ai'),('B','revB','reviewer');
INSERT INTO clients VALUES ('A','c1','quickbooks'),('A','c2','quickbooks'),('A','c3','spreadsheet'),('B','cB','quickbooks');
INSERT INTO assignments VALUES ('A','c1','rev1'),('A','c1','rev2'),('A','c1','prep1'),('A','c1','ai:c1'),('A','c2','rev2'),('A','c3','rev1'),('A','c3','ai:c3'),('B','cB','revB');
INSERT INTO proposals (firm_id,client_id,month,prepared_by,payload_hash) VALUES
  ('A','c1','2026-11','ai:c1','h-entry-1'),   -- id 1
  ('A','c1','2026-11','rev2','h-entry-2'),    -- id 2: rev2 prepared a correction in c1's November
  ('A','c2','2026-11','ai:c1','h-entry-3'),   -- id 3: another client of firm A
  ('B','cB','2026-11','revB','h-entry-4'),    -- id 4: another firm
  ('A','c3','2026-11','ai:c3','h-entry-5');   -- id 5: spreadsheet books
INSERT INTO workpapers (firm_id,client_id,month) VALUES ('A','c1','2026-11'),('A','c1','2026-11'),('A','c1','2026-11'); -- ids 1,2,3
INSERT INTO figures (firm_id,client_id,workpaper_id,origin) VALUES ('A','c1',1,'observed'),('A','c1',1,'confirmed'),('A','c1',2,'observed'),('A','c1',2,'reported'),('A','c1',3,'observed');
