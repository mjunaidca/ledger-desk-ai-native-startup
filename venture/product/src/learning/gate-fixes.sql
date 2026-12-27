-- Step 43: what Codex's reading of 26 December 2026 found in the gate, and the draft procedures (src/learning/procedures.ts).
--   two checks of one lesson that save at the same moment both keep their answer, and no yes follows a no
--   what the privacy filter found is kept beside a no that has no such finding
--   a way of working that came back in three finished months is kept as a proposal, for the expert only
--
-- Applied once, as the owner, last and before the code. The Worker before it runs on it unchanged.

-- ----- the gate's answers -----
-- One at a time for a client, in the turn an approval takes too. The number is given here, so two that both counted the same tries
-- can't clash, and an answer can't be passed over because its number was taken.
CREATE OR REPLACE FUNCTION lesson_gate_order() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE last integer; no boolean; found_before boolean;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtextextended('lessons:' || NEW.firm_id || ':' || NEW.client_id, 43));
  SELECT max(r.try), bool_or(r.result = 'rejected'), bool_or(cardinality(r.hidden_why) > 0) INTO last, no, found_before
    FROM lesson_gate_reports r WHERE r.firm_id = NEW.firm_id AND r.client_id = NEW.client_id AND r.candidate_id = NEW.candidate_id;
  IF no AND (NEW.result <> 'rejected' OR cardinality(NEW.hidden_why) = 0 OR found_before) THEN
    RAISE EXCEPTION 'LESSON_REJECTED: a rejected lesson is not tried again' USING ERRCODE = 'check_violation';
  END IF;
  NEW.try := coalesce(last, 0) + 1;
  RETURN NEW;
END $$;

-- ----- draft procedures -----
-- Fixed step names and rule numbers only, so nothing a client, a supplier or a model wrote can be in one. The matters behind it
-- stay here: their IDs name a firm and a client. Nothing in the product reads this table to do its work.
CREATE TABLE procedure_drafts (
  firm_id          text NOT NULL,
  client_id        text NOT NULL,
  draft_id         uuid NOT NULL DEFAULT gen_random_uuid(),
  -- Of the steps: the same way of working is proposed once for a client.
  fingerprint      text NOT NULL CHECK (fingerprint ~ '^[0-9a-f]{64}$'),
  steps            text[] NOT NULL CHECK (cardinality(steps) BETWEEN 3 AND 12 AND steps <@ ARRAY[
    'read-books', 'prove-balances', 'prepare-entries', 'approval-requested', 'approved', 'post', 'open-items-answered', 'signed', 'hand-over',
    'not-prepared', 'entry-arrived', 'export-arrived', 'rejected', 'expired', 'resumed', 'held-back', 'outcome-unknown', 'settled-by-reconciliation', 'handed-over-as-file', 'stopped']),
  rule_ids         text[] NOT NULL CHECK (array_to_string(rule_ids, ',', '?') ~ '^([A-D]?[0-9]+([.][0-9]+){0,2}(,|$))*$'),
  evidence_matters text[] NOT NULL,
  at               timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (firm_id, client_id, draft_id),
  UNIQUE (firm_id, client_id, fingerprint),
  FOREIGN KEY (firm_id, client_id) REFERENCES door_clients (firm_id, client_id)
);
ALTER TABLE procedure_drafts ENABLE ROW LEVEL SECURITY;
ALTER TABLE procedure_drafts FORCE ROW LEVEL SECURITY;
CREATE POLICY two_walls ON procedure_drafts FOR ALL TO ledger_app
  USING (firm_id = current_setting('app.firm_id', true) AND client_id = current_setting('app.client_id', true))
  WITH CHECK (firm_id = current_setting('app.firm_id', true) AND client_id = current_setting('app.client_id', true));
-- As every learning table (schema.sql): the eraser of one firm, no new work for a leaving one, and only ever added to.
CREATE POLICY firm_eraser_one_firm ON procedure_drafts FOR ALL TO firm_eraser USING (erasing_this(firm_id)) WITH CHECK (erasing_this(firm_id));
GRANT SELECT, UPDATE, DELETE ON procedure_drafts TO firm_eraser;
CREATE POLICY firm_not_leaving ON procedure_drafts AS RESTRICTIVE FOR ALL TO ledger_app USING (NOT firm_leaving(firm_id)) WITH CHECK (NOT firm_leaving(firm_id));
CREATE TRIGGER procedure_drafts_no_change BEFORE UPDATE OR DELETE ON procedure_drafts FOR EACH ROW EXECUTE FUNCTION controls_refuse_change();
CREATE TRIGGER procedure_drafts_no_truncate BEFORE TRUNCATE ON procedure_drafts FOR EACH STATEMENT EXECUTE FUNCTION controls_refuse_change();
GRANT SELECT, INSERT ON procedure_drafts TO ledger_app;

-- Three finished matters of this client, each named once, and in each of them every step and every rule.
CREATE FUNCTION procedure_check_evidence() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE proven integer;
BEGIN
  SELECT count(*) INTO proven FROM matters m
    WHERE m.firm_id = NEW.firm_id AND m.client_id = NEW.client_id AND m.matter_id = ANY (NEW.evidence_matters)
      AND 'finished' = (SELECT t.to_state FROM matter_transitions t WHERE t.firm_id = m.firm_id AND t.matter_id = m.matter_id ORDER BY t.step DESC LIMIT 1)
      AND NOT EXISTS (SELECT 1 FROM unnest(NEW.steps) s WHERE NOT EXISTS (SELECT 1 FROM case_records r WHERE r.firm_id = m.firm_id AND r.matter_id = m.matter_id AND coalesce(r.body->>'action', r.body->>'step') = s))
      AND NOT EXISTS (SELECT 1 FROM unnest(NEW.rule_ids) i WHERE NOT EXISTS (SELECT 1 FROM case_records r WHERE r.firm_id = m.firm_id AND r.matter_id = m.matter_id AND i = ANY (r.rule_ids)));
  IF proven < 3 OR proven <> cardinality(NEW.evidence_matters) THEN
    RAISE EXCEPTION 'PROCEDURE_EVIDENCE: a way of working needs three finished months of this client that all hold it' USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END $$;
-- The last statement is the part's marker (src/db/dev-setup.ts).
CREATE TRIGGER procedure_drafts_evidence BEFORE INSERT ON procedure_drafts FOR EACH ROW EXECUTE FUNCTION procedure_check_evidence();

-- Assumed by Claude:
-- - Three finished months, as for a lesson. The founder chose that number for lessons and has not been asked about procedures.
