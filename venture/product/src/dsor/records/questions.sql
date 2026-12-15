-- The worker's questions and people's answers (step 21). A question is about one received document; it is kept
-- because a receipt can arrive before its month has a case file. Like every record here: only ever added to,
-- behind the firm's wall. Applied after schema.sql, as its own part, so a database that already has the rest gets it.

CREATE TABLE door_questions (
  question_id text PRIMARY KEY,
  n           bigint NOT NULL UNIQUE,
  firm_id     text NOT NULL,
  client_id   text NOT NULL,
  month       text NOT NULL CHECK (month ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  sha256      text NOT NULL CHECK (sha256 ~ '^[0-9a-f]{64}$'),
  ask         text NOT NULL CHECK (length(ask) BETWEEN 1 AND 500),
  seen        text NOT NULL,
  suggestion  text,
  asked_by    text NOT NULL,
  at          timestamptz NOT NULL,
  UNIQUE (firm_id, question_id),
  -- The same question about the same document is one question, however often the worker asks it.
  UNIQUE (firm_id, client_id, month, sha256, ask)
);

-- One answer for a question. The first stays: the primary key refuses a second.
CREATE TABLE door_question_answers (
  question_id     text PRIMARY KEY,
  firm_id         text NOT NULL,
  answer          text NOT NULL CHECK (length(answer) BETWEEN 1 AND 1000),
  nothing_to_book boolean NOT NULL,
  -- The words came through another company's AI app, which wrote them down for the person.
  via_app         boolean NOT NULL DEFAULT false,
  by              text NOT NULL,
  at              timestamptz NOT NULL,
  FOREIGN KEY (firm_id, question_id) REFERENCES door_questions (firm_id, question_id)
);

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['door_questions', 'door_question_answers'] LOOP
    EXECUTE format('CREATE TRIGGER %I BEFORE UPDATE OR DELETE ON %I FOR EACH ROW EXECUTE FUNCTION door_refuse_change()', t || '_no_change', t);
    EXECUTE format('CREATE TRIGGER %I BEFORE TRUNCATE ON %I FOR EACH STATEMENT EXECUTE FUNCTION door_refuse_change()', t || '_no_truncate', t);
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', t);
    EXECUTE format($p$CREATE POLICY firm_wall ON %I
      USING (firm_id = current_setting('app.firm_id', true))
      WITH CHECK (firm_id = current_setting('app.firm_id', true))$p$, t);
  END LOOP;
END $$;

GRANT SELECT, INSERT ON door_questions, door_question_answers TO ledger_app;

-- Assumed by Claude:
-- - Questions live beside the door's records, not in the case file, because a month's case file starts only with the month.
-- - A wrong answer is never edited. The reviewer rejects the entry that came from it.
