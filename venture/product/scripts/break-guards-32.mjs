// Step 32: breaks each guard of the search on purpose, one at a time, and checks that a test fails for it.
// Each break is made in a throwaway copy, never in this folder, and the copies are left in the
// system's temporary folder. node scripts/break-guards-32.mjs, or with a word to break only the guards named with it.
import { spawn } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const S = "src/search/";
const BREAKS = [
  ["the firm and client wall", /the walls/i, [[S + "schema.sql", "USING (firm_id = current_setting('app.firm_id', true) AND client_id = current_setting('app.client_id', true))\n", "USING (true)\n"]]],
  ["forced row-level security", /under forced row-level security/i, [[S + "schema.sql", "    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', t);\n", ""]]],
  ["the wall on writing", /cannot write a passage in another firm/i, [[S + "schema.sql", "WITH CHECK (firm_id = current_setting('app.firm_id', true) AND client_id = current_setting('app.client_id', true))", "WITH CHECK (true)"]]],
  ["a leaving firm takes no document", /a firm that is leaving/i, [[S + "schema.sql", "    EXECUTE format('CREATE POLICY firm_not_leaving ON %I AS RESTRICTIVE FOR ALL TO ledger_app USING (NOT firm_leaving(firm_id)) WITH CHECK (NOT firm_leaving(firm_id))', t);\n", ""]]],
  ["the app can't change or delete", /cannot write a passage/i, [[S + "schema.sql", "GRANT SELECT, INSERT ON documents, document_uploads, passages TO ledger_app", "GRANT SELECT, INSERT, UPDATE, DELETE ON documents, document_uploads, passages TO ledger_app"]]],
  ["silence below the threshold", /gets silence|not called when no line is close/i, [[S + "search.ts", "Number(r.similarity) >= deps.embedder.threshold", "true"]]],
  ["a line that doesn't answer is not shown", /doesn't answer is not shown|only the lines it says yes/i, [[S + "search.ts", "verdicts[i] === true", "true"]]],
  ["an answer for every line", /too few answers/i, [[S + "search.ts", "verdicts.length !== near.length", "false as boolean"]]],
  ["a code must be in the line", /supplier's code/i, [[S + "search.ts", "codes.length ?", "false ?"]]],
  ["only the newest version", /a new version replaces/i, [[S + "search.ts", "n.version > d.version", "false"]]],
  ["the same upload is one document", /same upload sent twice/i, [[S + "ingest.ts", "if (before) return", "if (false as boolean && before) return"], [S + "ingest.ts", "if (same) return", "if (false as boolean && same) return"], [S + "ingest.ts", "last.sha256 === sha", "false as boolean"], [S + "schema.sql", "  UNIQUE (firm_id, client_id, upload_id),\n", ""], [S + "schema.sql", "  PRIMARY KEY (firm_id, client_id, upload_id),\n", ""]]],
  ["one upload at a time", /at once/i, [[S + "ingest.ts", 'await q("SELECT pg_advisory_xact_lock(hashtextextended($1, 32))", [`${books.firmId}/${books.clientId}/${doc.key}`]);', ""]]],
  ["the privacy step comes first", /only what the privacy step|planted detail/i, [[S + "ingest.ts", "const text = await deps.privacy(doc.text);", "const text = doc.text;"]]],
  ["two models are never compared", /another model/i, [[S + "search.ts", "r.embedding_model !== deps.embedder.model", "false as boolean"]]],
  ["a draft rule is left out", /a draft is never found/i, [[S + "knowledge.ts", 'd.status !== "stable"', "false"]]],
  ["the rule is the approved text", /nor a file whose words/i, [[S + "knowledge.ts", "(await sha256Hex(raw)) !== d.sha256", "false as boolean"]]],
  ["a dropped rule is gone", /no longer admits is gone/i, [[S + "schema.sql", "  DELETE FROM knowledge_passages;\n", ""], [S + "schema.sql", "FROM jsonb_to_recordset(p_rows) AS r(rule_id text, title text, version text, build_id text, line_start integer, part integer, content text, embedding text, embedding_model text, embedded_sha256 text);", "FROM jsonb_to_recordset(p_rows) AS r(rule_id text, title text, version text, build_id text, line_start integer, part integer, content text, embedding text, embedding_model text, embedded_sha256 text) ON CONFLICT DO NOTHING;"]]],
  ["no request writes the rules", /no request can write/i, [[S + "schema.sql", "GRANT SELECT ON knowledge_passages TO ledger_app", "GRANT SELECT, INSERT, UPDATE, DELETE ON knowledge_passages TO ledger_app"]]],
  ["a slow older upload is put aside", /older upload that finishes/i, [[S + "ingest.ts", "if (newer.length)", "if (false as boolean && newer.length)"]]],
  ["an upload that changed nothing is on record", /changed nothing, sent again/i, [[S + "ingest.ts", "      await finished(String(last.id));\n", ""]]],
  ["rules never loaded are owned up to", /never loaded/i, [[S + "search.ts", "rulesLoaded: rules.length > 0", "rulesLoaded: true"]]],
  ["the title is masked", /planted detail/i, [[S + "ingest.ts", "const title = await deps.privacy(doc.title);", "const title = doc.title;"]]],
  ["the firm may spend, asked before the embeddings", /nothing is sent/i, [[S + "embed-spend.ts", "if (!may.ok)", "if (false as boolean && !may.ok)"]], "test/search-embed-spend.test.ts"],
  ["the embeddings' cost is counted", /counts the cost/i, [[S + "embed-spend.ts", "await o.spend.recordUsage(", "await (async (..._: unknown[]) => undefined)("]], "test/search-embed-spend.test.ts"],
  ["the firm may spend, asked before the second check", /nothing is sent/i, [[S + "check-model.ts", "if (!may.ok)", "if (false as boolean && !may.ok)"]], "test/search-check-model.test.ts"],
  ["the second check's cost is counted", /counts the cost/i, [[S + "check-model.ts", "await o.spend.recordUsage(", "await (async (..._: unknown[]) => undefined)("]], "test/search-check-model.test.ts"],
  ["an answer cut short is refused", /cut short/i, [[S + "check-model.ts", 'if (out.stop_reason !== "end_turn")', "if (false as boolean)"]], "test/search-check-model.test.ts"],
  ["a question is cleaned first", /loses phones/i, [["src/tools/search.ts", "args.clientId, question.text, ", "args.clientId, args.question, "]], "test/search-tool.test.ts"],
  ["no filter, no search", /no filter was given/i, [["src/tools/search.ts", "(ctx.clean ?? REFUSE_ALL)", '(ctx.clean ?? (async (_u: string, text: string) => ({ ok: true as const, text, say: "" })))']], "test/search-tool.test.ts"],
  ["a phone only the filter sees", /only the filter sees/i, [["src/privacy/clean.ts", 'question: new Set(["private_address", "private_email", "private_phone", "account_number", "secret"])', 'question: new Set(["private_address", "secret"])']], "test/search-tool.test.ts"],
  ["no filter, no document", /masking is not set up/i, [[S + "upload.ts", "if (!deps.privacy) return", "if (false as boolean) return"]], "test/document-upload.test.ts"],
  ["a document's name holds no personal detail", /holds a person's name/i, [[S + "upload.ts", "if (masked !== words)", "if (false as boolean)"]], "test/document-upload.test.ts"],
  ["a stopped firm's upload is refused", /a firm that is/i, [[S + "upload.ts", "if (!free.ok)", "if (false as boolean && !free.ok)"]], "test/document-upload.test.ts"],
  ["failed work starts again", /started again/i, [[S + "upload.ts", "await there.restart()", "return"]], "test/document-upload.test.ts"],
];

function run(dir, file) {
  return new Promise((done) => {
    const p = spawn("npx", ["vitest", "run", ...(file ? [file] : ["--config", "vitest.native.config.ts", "test/search/search.node.ts", "test/search/planted.node.ts"])], { cwd: dir, env: { ...process.env, NO_COLOR: "1" } });
    let out = "";
    p.stdout.on("data", (x) => (out += x));
    p.stderr.on("data", (x) => (out += x));
    p.on("close", (code) => done({ code, out }));
  });
}
async function one([name, expected, edits, file]) {
  const top = mkdtempSync(join(tmpdir(), "break-32-"));
  const dir = join(top, "venture", "product");
    mkdirSync(dir, { recursive: true });
    for (const x of ["src", "test", "package.json", "tsconfig.json", "vitest.native.config.ts", "vitest.config.ts", "cloudflare.config.ts", "docs", "evals", "scripts"]) cpSync(join(root, x), join(dir, x), { recursive: true });
    symlinkSync(join(root, "node_modules"), join(dir, "node_modules"));
    symlinkSync(join(root, "..", "ksor"), join(top, "venture", "ksor"));
    for (const [file, from, to] of edits) {
      const text = readFileSync(join(dir, file), "utf8");
      if (text.split(from).length !== 2) return { name, noticed: false, why: `the text to break is not in ${file} exactly once` };
      writeFileSync(join(dir, file), text.replace(from, () => to));
    }
    const { code, out } = await run(dir, file);
    const failed = [...new Set([...out.matchAll(/FAIL\s+test\/\S+ > (.*)/g)].map((m) => m[1].trim()))];
    // Only the test written for the guard counts (Codex, round 1): another one failing proves nothing about it.
    return { name, noticed: name === "(nothing broken)" ? code === 0 : failed.some((f) => expected.test(f)) && /Tests\s+.*passed/.test(out), why: failed.join(" | ") || out.slice(-400) };
}
const waiting = [["(nothing broken)", /./, []], ...BREAKS.filter((b) => b[0].includes(process.argv[2] ?? ""))];
const results = [];
await Promise.all(Array.from({ length: 4 }, async () => { for (let b; (b = waiting.shift()); ) results.push(await one(b)); }));
for (const r of results) console.log(`${r.noticed ? "ok    " : "MISSED"} ${r.name}: ${r.name === "(nothing broken)" && r.noticed ? "all tests pass" : r.why}`);
const missed = results.filter((r) => !r.noticed).length;
console.log(`\n${results.length - 1 - missed} of ${results.length - 1} breaks noticed by a test.`);
process.exit(missed ? 1 : 0);

// Assumed by Claude:
// - Four copies at once is what this Mac runs without slowing the step 31 work beside it.
