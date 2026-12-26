// Step 32: made-up personal details planted in an uploaded document, then looked for everywhere the search keeps or sends
// words: both tables, what the embeddings model and the second check are sent, and the log. The filter is a stand-in.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, expect, it, vi } from "vitest";
import { setUpDatabase } from "../../src/db/dev-setup";
import { type Clean, maskDocument } from "../../src/privacy/clean";
import { testEmbedder } from "../../src/search/embed";
import { ingestDocument } from "../../src/search/ingest";
import { searchDocuments } from "../../src/search/search";
import { logLine } from "../../src/search/in-worker";
import { freshLedger } from "../native/harness.mjs";
import { PLANTED, stoppedClean, testClean } from "../privacy/kit";

const read = (path: string) => readFileSync(fileURLToPath(new URL(`../../${path}`, import.meta.url).href), "utf8");
const A = { firmId: "firm-planted", clientId: "plumber" };
const B = { firmId: "firm-planted", clientId: "florist" };
const TEXT = `Van fuel for ${PLANTED.person} is a business cost.\nSend receipts to ${PLANTED.address}.\n\nCall ${PLANTED.phone} or write to ${PLANTED.email}.\nPay from checking account ${PLANTED.account}.\nThe portal password is ${PLANTED.secret}.\nWork boots are paid once a year, up to $180.\n`;
const sent: string[] = [];
const embedder = { ...testEmbedder(), embed: async (texts: string[]) => { sent.push(...texts); return testEmbedder().embed(texts); } };
const put = (books: typeof A, clean: Clean) => ingestDocument({ sql: d.sql, embedder, privacy: (t) => maskDocument(clean, t), mayStill: async () => true }, books, { uploadId: "u1", receivedAt: "2026-12-22T09:00:00.000Z", key: "policy", title: `Policy of ${PLANTED.person}`, text: TEXT });
let d: Awaited<ReturnType<typeof freshLedger>>;
const all = async (table: string, client: string) => JSON.stringify((await d.ownerPool.query(`SELECT to_jsonb(t) AS row FROM ${table} t WHERE client_id = $1`, [client])).rows);

beforeAll(async () => {
  d = await freshLedger();
  await setUpDatabase((text: string, params?: unknown[]) => d.ownerPool.query(text, params).then((r: { rows: Array<Record<string, unknown>> }) => r.rows), read, {}, { worker: `t_pw_${process.pid}`, auth: `t_pa_${process.pid}` });
  await d.ownerPool.query("INSERT INTO door_firms (firm_id, exception_limit) VALUES ($1, '1000.00')", [A.firmId]);
  for (const b of [A, B]) await d.ownerPool.query("INSERT INTO door_clients (firm_id, client_id, settings) VALUES ($1, $2, '{}')", [b.firmId, b.clientId]);
});
afterAll(() => d?.close());

it("no planted detail, the name included, is in either table, in what a model is sent, or in the log; amounts and line numbers stay", async () => {
  const logs = vi.spyOn(console, "log");
  await put(A, testClean);
  const got = await searchDocuments({ sql: d.sql, embedder, answers: async (_q, lines) => { sent.push(...lines); return lines.map(() => true); } }, A, "work boots");
  console.log(logLine(got));
  expect(got.passages[0]).toMatchObject({ line: 7, quote: "Work boots are paid once a year, up to $180." });
  const tables = { documents: await all("documents", A.clientId), passages: await all("passages", A.clientId), models: sent.join("\n"), log: JSON.stringify(logs.mock.calls), shown: JSON.stringify(got) };
  expect(tables.passages).toContain("Van fuel for");
  for (const [place, words] of Object.entries(tables)) for (const [what, detail] of Object.entries(PLANTED)) expect(words.toLowerCase().includes(detail.toLowerCase()), `${what} in ${place}`).toBe(false);
});
it("with the filter stopped nothing is kept and nothing is sent", async () => {
  sent.length = 0;
  await expect(put(B, stoppedClean)).rejects.toThrow(/not passed on/);
  expect(sent).toEqual([]);
  expect([await all("documents", B.clientId), await all("passages", B.clientId)]).toEqual(["[]", "[]"]);
});
