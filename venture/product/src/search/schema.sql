-- Step 32: search by meaning over a client's own documents, and over the expert's approved rules.
--
--   documents           one row per version of a document a client gave us to answer from (an expense policy, the
--                       accountant's past answers). A new version is a new row; search reads only the newest.
--   document_uploads    one row per finished upload, in the order we received them
--   passages            the pieces of a document that are embedded, searched and cited, each with its line numbers
--   knowledge_passages  the expert's rules, only what `ksor build` admitted, the same for every firm; no request writes it
--
-- documents and passages stand behind both walls, firm and client, forced, like our own ledger. The Worker's role may
-- read and add, never change or delete; only the eraser of a leaving firm deletes (src/deletion/schema.sql). The text
-- kept here has already been through step 31's privacy module (src/search/ingest.ts), masked.
--
-- No approximate index (HNSW) on purpose: every search is inside one client, a few hundred passages at most, where
-- Postgres measures each one exactly and misses none. pgvector's README warns that an approximate index filters only
-- after its scan, and that one index shared by tenants lets one tenant's vectors affect another's results.
--
-- Run after the deletion part (src/db/dev-setup.ts PARTS): its loop gave the eraser every firm table there was then, so
-- these three get the same two policies here.

CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE documents (
  id         uuid NOT NULL DEFAULT gen_random_uuid(),
  firm_id    text NOT NULL,
  client_id  text NOT NULL,
  -- The document's name across versions, such as expense-policy, and the title a person reads.
  doc_key    text NOT NULL CHECK (doc_key ~ '^[a-z0-9][a-z0-9-]{0,79}$'),
  title      text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 200),
  version    integer NOT NULL CHECK (version > 0),
  -- The upload's own ID, so the same upload sent again is the same document.
  upload_id  text NOT NULL CHECK (char_length(upload_id) BETWEEN 1 AND 200),
  -- Of the masked text, never of the original.
  sha256     text NOT NULL CHECK (sha256 ~ '^[0-9a-f]{64}$'),
  added_at   timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (firm_id, client_id, id),
  UNIQUE (firm_id, client_id, doc_key, version),
  UNIQUE (firm_id, client_id, upload_id),
  FOREIGN KEY (firm_id, client_id) REFERENCES door_clients (firm_id, client_id)
);

-- Every upload that finished, with when we received it: one row each, also when it changed nothing or came too late. So a
-- slow older upload, or an old one sent again, can never take the place of a newer policy (Codex, step 32 round 1).
CREATE TABLE document_uploads (
  firm_id     text NOT NULL,
  client_id   text NOT NULL,
  upload_id   text NOT NULL CHECK (char_length(upload_id) BETWEEN 1 AND 200),
  doc_key     text NOT NULL,
  received_at timestamptz NOT NULL,
  -- The version it became or agreed with. Null: a newer upload had finished first, and nothing of this one was kept.
  document_id uuid,
  finished_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (firm_id, client_id, upload_id),
  FOREIGN KEY (firm_id, client_id, document_id) REFERENCES documents (firm_id, client_id, id)
);

CREATE TABLE passages (
  firm_id         text NOT NULL,
  client_id       text NOT NULL,
  document_id     uuid NOT NULL,
  line_start      integer NOT NULL CHECK (line_start > 0),
  line_end        integer NOT NULL,
  -- A very long line is cut into parts, each citing the same line.
  part            integer NOT NULL DEFAULT 1 CHECK (part > 0),
  content         text NOT NULL CHECK (content ~ '\S'),
  embedding       vector(1024) NOT NULL,
  embedding_model text NOT NULL,
  -- The text the numbers were made from. A passage whose words and numbers don't belong together is refused.
  embedded_sha256 text NOT NULL,
  PRIMARY KEY (firm_id, client_id, document_id, line_start, part),
  FOREIGN KEY (firm_id, client_id, document_id) REFERENCES documents (firm_id, client_id, id),
  CONSTRAINT lines_in_order CHECK (line_end >= line_start),
  CONSTRAINT embedding_matches_content CHECK (embedded_sha256 = encode(sha256(convert_to(content, 'UTF8')), 'hex'))
);

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['documents', 'document_uploads', 'passages'] LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', t);
    EXECUTE format($p$CREATE POLICY two_walls ON %I FOR ALL TO ledger_app
      USING (firm_id = current_setting('app.firm_id', true) AND client_id = current_setting('app.client_id', true))
      WITH CHECK (firm_id = current_setting('app.firm_id', true) AND client_id = current_setting('app.client_id', true))$p$, t);
    -- As src/deletion/schema.sql does for every firm table: the eraser of one firm, and no new work for a leaving one.
    EXECUTE format('CREATE POLICY firm_eraser_one_firm ON %I FOR ALL TO firm_eraser USING (erasing_this(firm_id)) WITH CHECK (erasing_this(firm_id))', t);
    EXECUTE format('GRANT SELECT, UPDATE, DELETE ON %I TO firm_eraser', t);
    EXECUTE format('CREATE POLICY firm_not_leaving ON %I AS RESTRICTIVE FOR ALL TO ledger_app USING (NOT firm_leaving(firm_id)) WITH CHECK (NOT firm_leaving(firm_id))', t);
  END LOOP;
END $$;
GRANT SELECT, INSERT ON documents, document_uploads, passages TO ledger_app;

-- The cost of making a document searchable belongs to no chat, month or tool call, so it has its own kind.
ALTER TABLE usage DROP CONSTRAINT usage_job_kind_check;
ALTER TABLE usage ADD CONSTRAINT usage_job_kind_check CHECK (job_kind IN ('month_close', 'chat_turn', 'mcp_call', 'document_ingest'));

-- ----- the expert's approved rules -----

CREATE TABLE knowledge_passages (
  rule_id         text NOT NULL,
  title           text NOT NULL,
  -- The first 12 characters of the approved file's fingerprint in ksor's build, and that build.
  version         text NOT NULL CHECK (version ~ '^[0-9a-f]{12}$'),
  build_id        text NOT NULL,
  line_start      integer NOT NULL CHECK (line_start > 0),
  part            integer NOT NULL DEFAULT 1 CHECK (part > 0),
  content         text NOT NULL CHECK (content ~ '\S'),
  embedding       vector(1024) NOT NULL,
  embedding_model text NOT NULL,
  embedded_sha256 text NOT NULL,
  PRIMARY KEY (rule_id, line_start, part),
  CONSTRAINT knowledge_embedding_matches CHECK (embedded_sha256 = encode(sha256(convert_to(content, 'UTF8')), 'hex'))
);
-- Replaces the whole index with one build's rules, all or nothing, so a rule the build dropped is gone.
-- Run by the publish job as the owner; the Worker cannot call it.
CREATE FUNCTION knowledge_publish(p_rows jsonb) RETURNS integer LANGUAGE plpgsql AS $$
DECLARE n integer;
BEGIN
  LOCK TABLE knowledge_passages IN EXCLUSIVE MODE;
  DELETE FROM knowledge_passages;
  INSERT INTO knowledge_passages (rule_id, title, version, build_id, line_start, part, content, embedding, embedding_model, embedded_sha256)
    SELECT r.rule_id, r.title, r.version, r.build_id, r.line_start, r.part, r.content, r.embedding::vector, r.embedding_model, r.embedded_sha256
    FROM jsonb_to_recordset(p_rows) AS r(rule_id text, title text, version text, build_id text, line_start integer, part integer, content text, embedding text, embedding_model text, embedded_sha256 text);
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n;
END $$;
REVOKE ALL ON FUNCTION knowledge_publish(jsonb) FROM PUBLIC;
-- The last statement is the part's marker (src/db/dev-setup.ts).
GRANT SELECT ON knowledge_passages TO ledger_app;

-- Assumed by Claude:
-- - A client has at most a few thousand passages. Above that, measure first, then consider an index per the pgvector docs.
-- - No role but the owner may publish rules; the job runs from the founder's Mac, like every other owner script.
