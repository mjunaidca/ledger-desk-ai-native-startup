// Step 32, written before src/search/ and seen failing first. Search by meaning over a client's own documents, inside
// both walls (firm and client), in a throwaway PostgreSQL 17 with pgvector. Everything is made up.
// The test embedder is a short word list, not a model: these tests show the wiring (walls, citations, silence,
// versions, retries). How good the real model is at finding lines is measured by test/search/retrieval.node.ts.
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { setUpDatabase } from "../../src/db/dev-setup";
import { testEmbedder, type Embedder } from "../../src/search/embed";
import { ingestDocument, type Ingest, type Ingested } from "../../src/search/ingest";
import { publishKnowledge } from "../../src/search/knowledge";
import type { AnswerCheck } from "../../src/search/check";
import { sha256Hex } from "../../src/search/hash";
import { searchDocuments } from "../../src/search/search";
import { memberForIn } from "../../src/dsor/records/postgres-store";
import { type DocumentKey, ingestUploaded, mayAdd, receiveDocument } from "../../src/search/upload";
import { freshLedger } from "../native/harness.mjs";

type Db = Awaited<ReturnType<typeof freshLedger>>;
type Q = (text: string, params?: unknown[]) => Promise<Array<Record<string, unknown>>>;
const read = (path: string) => readFileSync(decodeURIComponent(new URL(`../../${path}`, import.meta.url).pathname), "utf8");

const A = { firmId: "firm-search-a", clientId: "plumber" };
const A2 = { firmId: "firm-search-a", clientId: "florist" };
const B = { firmId: "firm-search-b", clientId: "plumber" };
/** A firm of its own: the record of a deletion can't be taken back between tests. */
const LEAVING = { firmId: "firm-search-leaving", clientId: "plumber" };
const POLICY = "Vehicle running costs for business use are paid by the business.\nWork boots are paid once a year.\nSupplier SUP-4471 is approved for copper pipe only.\n";
const embedder = testEmbedder();
/** Step 31's privacy module goes here when it is built; the tests pass text through and check it was asked. */
/** The second check, saying yes to every line, for the tests that are about something else. */
const yes = async (_q: string, lines: string[]) => lines.map(() => true);
const asItIs = async (text: string) => text;

let n = 0;
/** When an upload was received: one second after another. */
const at = (second: number) => new Date(Date.UTC(2026, 11, 22, 9, 0, second)).toISOString();
let d: Db;
const q: Q = (text, params) => d.ownerPool.query(text, params).then((r: { rows: Array<Record<string, unknown>> }) => r.rows);
// One database for this file: setting it up takes seconds. Each test starts with the three tables empty.
beforeAll(async () => {
  d = await freshLedger();
  await setUpDatabase(q, read, {}, { worker: `t_sw_${process.pid}`, auth: `t_sa_${process.pid}` });
  for (const { firmId, clientId } of [A, A2, B, LEAVING]) {
    await q("INSERT INTO door_firms (firm_id, exception_limit) VALUES ($1, '1000.00') ON CONFLICT DO NOTHING", [firmId]);
    await q("INSERT INTO door_clients (firm_id, client_id, settings) VALUES ($1, $2, '{}')", [firmId, clientId]);
  }
});
afterAll(() => d?.close());
async function db() {
  await q("TRUNCATE documents, passages, document_uploads, knowledge_passages");
  const put = (books: typeof A, text: string, more: Partial<Ingest> = {}) => ingestDocument({ sql: d.sql, embedder, privacy: asItIs, mayStill: async () => true }, books, { uploadId: `up-${++n}`, receivedAt: at(n), key: "expense-policy", title: "Expense policy", text, ...more }) as Promise<Ingested>;
  const ask = (books: typeof A, question: string, answers: AnswerCheck = yes) => searchDocuments({ sql: d.sql, embedder, answers }, books, question);
  return { d, q, put, ask };
}

it("an upload taken before the release of 25 December 2026 and sent again after it does not replace a newer document", async () => {
  const { put, ask, q } = await db();
  const doc = { pressId: "press-old", key: "expense-policy", title: "Expense policy", text: "Van fuel is a business cost.\n" };
  // As the code before that release named it.
  const before = await sha256Hex(JSON.stringify([A.firmId, A.clientId, doc.pressId, await sha256Hex(JSON.stringify([doc.key, doc.title, doc.text]))]));
  await put(A, doc.text, { uploadId: before });
  await put(A, "Van fuel is a personal cost.\n");
  const kept = new Map<string, { text: string; meta: Record<string, string> }>();
  const work: DocumentKey[] = [];
  // Its Workflow's own record is gone by now, so the work really runs again.
  await receiveDocument({ privacy: asItIs, mayStart: async () => ({ ok: true }), now: () => new Date(at(++n)), keep: async (k, text, meta) => void kept.set(k, { text, meta }), arrival: async (_k, now) => now, olderWork: async () => "none", start: async (_id, p) => void work.push(p) }, { ...A, by: "u-1" }, doc);
  await ingestUploaded({ file: async (k) => kept.get(k) ?? null, ingest: (books, d2) => ingestDocument({ sql: d.sql, embedder, privacy: asItIs, mayStill: async () => true }, books, d2), mayStill: async () => true }, `doc-${work[0]!.uploadId}-${work[0]!.sha256.slice(0, 16)}`, work[0]!);
  expect((await q("SELECT max(version)::int AS v FROM documents"))[0]!.v).toBe(2);
  expect(JSON.stringify(await ask(A, "is van fuel a cost?"))).toContain("personal cost");
});

describe("the walls", () => {
  it("documents and passages carry firm and client, under forced row-level security", async () => {
    const { q } = await db();
    const rows = await q(`SELECT c.relname, c.relrowsecurity AS rls, c.relforcerowsecurity AS force,
      (SELECT count(*)::int FROM pg_attribute a WHERE a.attrelid = c.oid AND a.attname IN ('firm_id', 'client_id') AND a.attnotnull) AS keys
      FROM pg_class c WHERE c.relname IN ('documents', 'passages') ORDER BY 1`);
    expect(rows).toEqual([{ relname: "documents", rls: true, force: true, keys: 2 }, { relname: "passages", rls: true, force: true, keys: 2 }]);
  });
  it("another firm's passage is never returned, even when it is the closest there is", async () => {
    const { put, ask } = await db();
    await put(B, "Van fuel is a business cost.\n");
    await put(A, "Work boots are paid once a year.\n");
    expect((await ask(B, "van fuel")).outcome).toBe("found");
    const got = await ask(A, "van fuel");
    expect(got.outcome).not.toBe("found");
    expect(JSON.stringify(got)).not.toMatch(/fuel is a business cost/);
  });
  it("nor is another client's of the same firm", async () => {
    const { put, ask } = await db();
    await put(A2, "Van fuel is a business cost.\n");
    const got = await ask(A, "van fuel");
    expect(got.outcome).toBe("not_covered");
    expect(JSON.stringify(got)).not.toMatch(/fuel is a business cost/);
  });
  it("a statement with no company filter still sees only the transaction's own client", async () => {
    const { d, put } = await db();
    await put(A, POLICY); await put(A2, POLICY); await put(B, POLICY);
    const rows = await d.sql.tx(A, (q) => q("SELECT DISTINCT firm_id, client_id FROM passages"));
    expect(rows).toEqual([{ firm_id: A.firmId, client_id: A.clientId }]);
    expect((await d.asApp("SELECT 1 FROM passages")).rows).toEqual([]);
  });
  it("the app cannot write a passage in another firm's name, change one or delete one", async () => {
    const { d, put } = await db();
    await put(A, POLICY);
    const wrong = await d.asApp("INSERT INTO documents (firm_id, client_id, doc_key, title, version, upload_id, sha256) VALUES ($1, $2, 'x', 'x', 1, 'x', repeat('0', 64))", [B.firmId, B.clientId], A);
    expect(wrong.error).toMatch(/row-level security/);
    expect((await d.asApp("UPDATE passages SET content = 'changed'", [], A)).error).toMatch(/permission denied/);
    expect((await d.asApp("DELETE FROM passages", [], A)).error).toMatch(/permission denied/);
  });
});

describe("cite or stay silent", () => {
  it("every result names its document, version and line, with the words of that line", async () => {
    const { put, ask } = await db();
    await put(A, POLICY);
    const got = await ask(A, "can I claim the van's petrol?");
    expect(got.outcome).toBe("found");
    expect(got.passages[0]).toMatchObject({ source: "client_document", document: "expense-policy", title: "Expense policy", version: "1", line: 1, quote: "Vehicle running costs for business use are paid by the business." });
    for (const p of got.passages) expect(p.document && p.line > 0 && p.quote).toBeTruthy();
  });
  it("a question the documents don't answer gets silence, with no line at all", async () => {
    const { put, ask } = await db();
    await put(A, POLICY);
    expect(await ask(A, "do we give staff a Christmas bonus?")).toMatchObject({ outcome: "not_covered", passages: [] });
  });
  it("says when our expert's rules were never loaded, so silence is not taken for having looked at them", async () => {
    const { put, ask } = await db();
    await put(A, POLICY);
    expect(await ask(A, "gym membership")).toMatchObject({ outcome: "not_covered", rulesLoaded: false });
  });
  it("a client with no documents gets silence, not an error", async () => {
    const { ask } = await db();
    expect(await ask(A, "van fuel")).toMatchObject({ outcome: "not_covered", passages: [] });
  });
  it("a supplier's code finds its own line, and a code the documents don't hold finds nothing", async () => {
    const { put, ask } = await db();
    await put(A, POLICY);
    expect((await ask(A, "what about SUP-4471?")).passages.map((p) => p.line)).toEqual([3]);
    expect((await ask(A, "is supplier SUP-9999 approved for copper pipe?")).outcome).toBe("not_covered");
  });
});

describe("the second check: does the line answer the question?", () => {
  it("a line close in meaning that doesn't answer is not shown, and is counted as a near miss", async () => {
    const { put, ask } = await db();
    await put(A, POLICY);
    const got = await ask(A, "van fuel", async (_q, lines) => lines.map(() => false));
    expect(got).toMatchObject({ outcome: "not_covered", passages: [], nearMisses: 1 });
  });
  it("only the lines it says yes to are shown", async () => {
    const { put, ask } = await db();
    await put(A, "Van fuel is paid by the business.\nVan washing is paid by the driver.\n");
    const got = await ask(A, "van", async (_q, lines) => lines.map((l) => /washing/.test(l)));
    expect(got.passages.map((p) => p.line)).toEqual([2]);
    expect(got.nearMisses).toBe(1);
  });
  it("it is given the question and this client's lines only, and is not called when no line is close", async () => {
    const { put, ask } = await db();
    await put(A, POLICY);
    await put(B, "Van fuel is never paid.\n");
    const seen: unknown[] = [];
    const watch: AnswerCheck = async (q, lines) => { seen.push([q, lines]); return lines.map(() => true); };
    await ask(A, "van fuel", watch);
    expect(seen).toEqual([["van fuel", ["Vehicle running costs for business use are paid by the business."]]]);
    await ask(A, "gym membership", watch);
    expect(seen).toHaveLength(1);
  });
  it("when it fails or gives too few answers, the search fails: never shown unchecked, never 'not covered'", async () => {
    const { put, ask } = await db();
    await put(A, POLICY);
    await expect(ask(A, "van fuel", async () => { throw new Error("the model is not answering"); })).rejects.toThrow(/not answering/);
    await expect(ask(A, "van fuel", async () => [])).rejects.toThrow(/every line/);
  });
});

describe("bringing a document in", () => {
  it("the same upload sent twice is one document, also when both arrive at once", async () => {
    const { q, put } = await db();
    const one = { uploadId: "upload-1" };
    const both = await Promise.all([put(A, POLICY, one), put(A, POLICY, one)]);
    await put(A, POLICY, one);
    expect(new Set(both.map((r) => r.documentId)).size).toBe(1);
    expect(await q("SELECT (SELECT count(*)::int FROM documents) AS d, (SELECT count(*)::int FROM passages) AS p")).toEqual([{ d: 1, p: 3 }]);
  });
  it("eight different uploads of one document at once: versions in a row, every upload on record, the last one sent answers", async () => {
    const { q, put, ask } = await db();
    const all = await Promise.all([1, 2, 3, 4, 5, 6, 7, 8].map((i) => put(A, `Van fuel is paid up to ${i}0 dollars.\n`)));
    // One that finishes after a newer one is put aside, so there may be fewer than eight; the last one sent is what answers.
    const kept = all.filter((r) => r.added).map((r) => r.version).sort();
    expect(kept).toEqual(kept.map((_, i) => i + 1));
    expect((await q("SELECT count(*)::int AS n FROM passages"))[0]!.n).toBe(kept.length);
    expect((await q("SELECT count(*)::int AS n FROM document_uploads"))[0]!.n).toBe(8);
    expect((await ask(A, "van fuel")).passages.map((p) => p.quote)).toEqual(["Van fuel is paid up to 80 dollars."]);
  });
  it("the same text uploaded again as the current version adds nothing", async () => {
    const { q, put } = await db();
    await put(A, POLICY);
    expect(await put(A, POLICY)).toMatchObject({ version: 1, added: false });
    expect((await q("SELECT count(*)::int AS p FROM passages"))[0]!.p).toBe(3);
  });
  it("a new version replaces the old one in search, and the old one is kept (fear D)", async () => {
    const { q, put, ask } = await db();
    await put(A, "Van fuel is a business cost.\n");
    await put(A, "Van fuel is personal.\n");
    const got = await ask(A, "van fuel");
    expect(got.passages.map((p) => [p.version, p.quote])).toEqual([["2", "Van fuel is personal."]]);
    expect((await q("SELECT count(*)::int AS n FROM documents"))[0]!.n).toBe(2);
  });
  it("an older upload that finishes after a newer one never answers (fear D, found by Codex)", async () => {
    const { put, ask } = await db();
    const [older, newer] = [{ uploadId: "older", receivedAt: at(100) }, { uploadId: "newer", receivedAt: at(200) }];
    await put(A, "Van fuel is personal.\n", newer);
    expect(await put(A, "Van fuel is a business cost.\n", older)).toMatchObject({ added: false, superseded: true });
    expect((await ask(A, "van fuel")).passages.map((p) => p.quote)).toEqual(["Van fuel is personal."]);
  });
  it("an upload that changed nothing, sent again after a newer policy, does not bring the old one back; nor does a slow one between them", async () => {
    const { put, ask } = await db();
    const [OLD, NEW] = ["Van fuel is a business cost.\n", "Van fuel is personal.\n"];
    await put(A, OLD, { uploadId: "one", receivedAt: at(100) });
    const same = { uploadId: "same", receivedAt: at(300) };
    expect(await put(A, OLD, same)).toMatchObject({ added: false });
    // Received before "same", finished after it: "same" said the old text still stands.
    expect(await put(A, NEW, { uploadId: "between", receivedAt: at(200) })).toMatchObject({ added: false, superseded: true });
    await put(A, NEW, { uploadId: "last", receivedAt: at(400) });
    await put(A, OLD, { ...same, receivedAt: at(500) });
    expect((await ask(A, "van fuel")).passages.map((p) => p.quote)).toEqual(["Van fuel is personal."]);
  });
  it("when embedding fails, nothing of the document is kept, and the old version still answers", async () => {
    const { d, q, put, ask } = await db();
    await put(A, "Van fuel is a business cost.\n");
    const broken: Embedder = { ...embedder, embed: async () => { throw new Error("the model did not answer"); } };
    await expect(ingestDocument({ sql: d.sql, embedder: broken, privacy: asItIs, mayStill: async () => true }, A, { uploadId: "u-broken", receivedAt: at(900), key: "expense-policy", title: "Expense policy", text: "Van fuel is personal.\n" })).rejects.toThrow(/did not answer/);
    expect((await q("SELECT count(*)::int AS n FROM documents"))[0]!.n).toBe(1);
    expect((await ask(A, "van fuel")).outcome).toBe("found");
  });
  it("only what the privacy step returns is embedded and kept; when it fails, nothing is", async () => {
    const { d, q } = await db();
    const seen: string[] = [];
    const watching: Embedder = { ...embedder, embed: async (t) => { seen.push(...t); return embedder.embed(t); } };
    const doc = { uploadId: "u-p", receivedAt: at(1), key: "k", title: "T", text: "Zelda Quillfeather approves van fuel.\n" };
    await ingestDocument({ sql: d.sql, embedder: watching, privacy: async (t) => t.replace("Zelda Quillfeather", "[PRIVATE_PERSON]"), mayStill: async () => true }, A, doc);
    expect(seen.join()).not.toMatch(/Quillfeather/);
    expect(JSON.stringify(await q("SELECT content FROM passages"))).not.toMatch(/Quillfeather/);
    await expect(ingestDocument({ sql: d.sql, embedder, privacy: async () => { throw new Error("the filter is down"); }, mayStill: async () => true }, A2, doc)).rejects.toThrow(/filter is down/);
    expect((await q("SELECT count(*)::int AS n FROM documents WHERE client_id = $1", [A2.clientId]))[0]!.n).toBe(0);
  });
  it("a sender who loses the role or the client while it is masked and embedded: nothing is kept (Codex)", async () => {
    const { d, q, put } = await db();
    await q("INSERT INTO door_firms (firm_id, exception_limit) VALUES ($1, '100.00') ON CONFLICT DO NOTHING", [A.firmId]);
    await q("INSERT INTO door_clients (firm_id, client_id, settings) VALUES ($1, $2, '{\"adapter\":\"fake\"}') ON CONFLICT DO NOTHING", [A.firmId, A.clientId]);
    await q("INSERT INTO door_members (firm_id, user_id, roles, kind, position) VALUES ($1, 'u-rev', '{reviewer}', 'human', 91)", [A.firmId]);
    await q("INSERT INTO door_assignments (firm_id, user_id, client_id) VALUES ($1, 'u-rev', $2)", [A.firmId, A.clientId]);
    const mayStill = async (x: Parameters<typeof memberForIn>[0]) => mayAdd(await memberForIn(x, A.firmId, "u-rev", A.clientId));
    const doc = { uploadId: "u-mid", receivedAt: at(950), key: "expense-policy", title: "Expense policy", text: "Van fuel is shared.\n" };
    await put(A, "Van fuel is personal.\n");
    const during = (change: string) => ({ ...embedder, embed: async (t: string[]) => { await q(change, [A.firmId]); return embedder.embed(t); } });
    for (const [lose, back] of [["UPDATE door_members SET roles = '{viewer}' WHERE firm_id = $1 AND user_id = 'u-rev'", "UPDATE door_members SET roles = '{reviewer}' WHERE firm_id = $1 AND user_id = 'u-rev'"], ["DELETE FROM door_assignments WHERE firm_id = $1 AND user_id = 'u-rev'", `INSERT INTO door_assignments (firm_id, user_id, client_id) VALUES ($1, 'u-rev', '${A.clientId}')`]]) {
      expect(await ingestDocument({ sql: d.sql, embedder: during(lose!), privacy: asItIs, mayStill }, A, doc)).toEqual({ notAllowed: true });
      expect(await q("SELECT 1 FROM document_uploads WHERE upload_id = 'u-mid'")).toEqual([]);
      await q(back!, [A.firmId]);
    }
    expect(await ingestDocument({ sql: d.sql, embedder, privacy: asItIs, mayStill }, A, doc)).toMatchObject({ added: true, version: 2 });
  });
  it("numbers from another model are never compared: the search says so", async () => {
    const { d, put } = await db();
    await put(A, POLICY);
    await expect(searchDocuments({ sql: d.sql, embedder: { ...embedder, model: "another-model" }, answers: yes }, A, "van fuel")).rejects.toThrow(/another model/);
  });
});

it("a firm that is leaving gets no new document, also from work that had already started, and its lines are found no more", async () => {
  const { q, put, ask } = await db();
  await put(LEAVING, "Van fuel is a business cost.\n");
  const slow = async (text: string) => { await q("INSERT INTO deletion_runs (run_id, firm_id, stage, asked_by, export_given_at) VALUES (gen_random_uuid(), $1, 'content', 'test', now()) ON CONFLICT DO NOTHING", [LEAVING.firmId]); return text; };
  await expect(ingestDocument({ sql: d.sql, embedder, privacy: slow, mayStill: async () => true }, LEAVING, { uploadId: "late", receivedAt: at(1), key: "late", title: "Late", text: "Van fuel is personal.\n" })).rejects.toThrow(/row-level security/);
  expect((await ask(LEAVING, "van fuel")).outcome).toBe("not_covered");
});

describe("the expert's approved rules", () => {
  const lock = JSON.parse(read("../ksor/build.lock.json"));
  const file = (path: string) => read(`../ksor/knowledge/${path}`);
  // Three rules are enough here, and keep the test quick.
  const few = { ...lock, documents: lock.documents.filter((x: { path: string }) => /lr-(c5-01|c5-02|c4-04)-/.test(x.path)) };

  it("are found for every firm, cited with the rule and its version, and say whose words they are", async () => {
    const { q, ask } = await db();
    await publishKnowledge(q, embedder, few, file);
    for (const who of [A, B]) {
      const got = await ask(who, "phone bill");
      expect(got.outcome).toBe("found");
      expect(got.passages[0]).toMatchObject({ source: "approved_rule", document: "C5.2" });
      expect(got.passages[0]!.version).toMatch(/^[0-9a-f]{12}$/);
    }
  });
  it("a draft is never found, nor a file whose words are not the ones approved", async () => {
    const { q, ask } = await db();
    const phone = few.documents.find((x: { path: string }) => /c5-02/.test(x.path));
    await publishKnowledge(q, embedder, { ...few, documents: [{ ...phone, status: "draft" }] }, file);
    expect((await ask(A, "phone bill")).outcome).toBe("not_covered");
    await expect(publishKnowledge(q, embedder, few, (p) => `${file(p)}\nAn added line.`)).rejects.toThrow(/not the text the build admitted/);
  });
  it("a rule the next build no longer admits is gone from search", async () => {
    const { q, ask } = await db();
    await publishKnowledge(q, embedder, few, file);
    await publishKnowledge(q, embedder, { ...few, documents: few.documents.filter((x: { path: string }) => !/c5-02/.test(x.path)) }, file);
    expect((await ask(A, "phone bill")).passages.filter((p) => p.document === "C5.2")).toEqual([]);
  });
  it("no request can write them", async () => {
    const { d } = await db();
    for (const sql of ["INSERT INTO knowledge_passages DEFAULT VALUES", "UPDATE knowledge_passages SET content = 'x'", "DELETE FROM knowledge_passages"]) expect((await d.asApp(sql, [], A)).error).toMatch(/permission denied/);
  });
  it("a rule and the client's own policy that both answer are both shown, each with its source", async () => {
    const { q, put, ask } = await db();
    await publishKnowledge(q, embedder, few, file);
    await put(A, "The phone bill is personal.\n");
    const got = await ask(A, "phone bill");
    expect(new Set(got.passages.map((p) => p.source))).toEqual(new Set(["client_document", "approved_rule"]));
    expect(got.twoSources).toBe(true);
  });
});

// Assumed by Claude:
// - One non-empty line is one passage, because the made-up policies and past answers are one rule a line.
// - A rule's version is the first 12 characters of the approved file's fingerprint in ksor's build.
