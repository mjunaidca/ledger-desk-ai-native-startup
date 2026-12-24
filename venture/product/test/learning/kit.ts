// Step 43's made-up firms: a throwaway Postgres with every part a deploy adds, two firms whose clients share IDs on purpose
// (so only the walls tell them apart), and months of a made-up reviewer's answers. No real firm, person or supplier.
import { readFileSync } from "node:fs";
import { LEARNING_ROLES_SQL, setUpDatabase } from "../../src/db/dev-setup";
import { recordsOver, WORKER_ROLE_SQL } from "../../src/db/records-connection";
import type { BooksRef } from "../../src/dsor/types";
import { type MonthFacts, recordExperience } from "../../src/learning/experience";
import { sha256Hex } from "../../src/search/hash";
import { freshLedger } from "../native/harness.mjs";
import { testClean } from "../privacy/kit";

export type Row = Record<string, unknown>;
export const A: BooksRef = { firmId: "learn-a", clientId: "client-1" };
export const A2: BooksRef = { firmId: "learn-a", clientId: "client-2" };
export const B: BooksRef = { firmId: "learn-b", clientId: "client-1" };
export const MONTHS = ["2026-06", "2026-07", "2026-08", "2026-09", "2026-10"] as const;

const read = (p: string) => readFileSync(decodeURIComponent(new URL(`../../${p}`, import.meta.url).pathname), "utf8");
let n = 0;
export async function world() {
  const d = await freshLedger();
  const q = (t: string, p?: unknown[]): Promise<Row[]> => d.ownerPool.query(t, p).then((r: { rows: Row[] }) => r.rows);
  const tag = `${process.pid}_${++n}`;
  await setUpDatabase(q, read, {}, { worker: `t_lw_${tag}`, auth: `t_la_${tag}` });
  const login = `t_ln_${tag}`;
  await q(`DROP ROLE IF EXISTS ${login}`);
  for (const s of [...WORKER_ROLE_SQL, ...LEARNING_ROLES_SQL]) await q(s.replaceAll("ledger_worker", login).replace("$PASSWORD", "'test-only-not-a-real-password'"));
  const sql = recordsOver(d.connectionStringFor(login));
  for (const f of ["learn-a", "learn-b"]) {
    await q("INSERT INTO door_firms (firm_id, exception_limit) VALUES ($1, '100.00')", [f]);
    let i = 0;
    for (const [u, r] of [["rev", "reviewer"], ["prep", "preparer"], ["away", "reviewer"]]) await q("INSERT INTO door_members (firm_id, user_id, roles, kind, position) VALUES ($1, $2, $3::text[], 'human', $4)", [f, `${u}-${f}`, [r], ++i]);
    await q("INSERT INTO door_members (firm_id, user_id, roles, kind, position) VALUES ($1, $2, '{preparer}', 'ai', 9)", [f, `ai-${f}`]);
    for (const c of ["client-1", "client-2"]) {
      await q("INSERT INTO door_clients (firm_id, client_id, settings) VALUES ($1, $2, '{\"adapter\":\"fake\"}')", [f, c]);
      for (const u of ["rev", "prep", "ai"]) await q("INSERT INTO door_assignments (firm_id, user_id, client_id) VALUES ($1, $2, $3)", [f, `${u}-${f}`, c]);
    }
  }
  return { d, q, sql, login, close: async () => { await sql.close(); await q(`DROP ROLE IF EXISTS ${login}`).catch(() => undefined); await d.close(); } };
}
export type World = Awaited<ReturnType<typeof world>>;

type Item = MonthFacts["items"][number];
export const said = (words: string, toAccount: string, over: Partial<Item> = {}): Item => ({ source: "reviewer", kind: "answer", words, fromAccount: "14900", toAccount, evidenceId: `p-${words.length}-${toAccount}`, ...over });
export const facts = (books: BooksRef, month: string, items: Item[], over: Partial<MonthFacts> = {}): MonthFacts => ({
  jobId: `close:${books.firmId}:${books.clientId}:${month}`, month, outcome: "finished", correlationId: `job-${books.firmId}-${books.clientId}-${month}`,
  finishedAt: `${month}-28T12:00:00.000Z`, inputs: { fingerprints: ["f1"] }, output: { posted: items.length, refused: 0, workpapers: 12 }, items, ...over,
});
export const keep = (w: World, books: BooksRef, f: MonthFacts) => recordExperience({ sql: w.sql.ledger, clean: testClean }, books, f);

/** One held-out or visible case, put in by the owner as a person would write the set. */
export async function addCase(w: World, books: BooksRef, id: string, split: "visible" | "held_out", about: string, words: string, expected: string | null) {
  await w.q("INSERT INTO lesson_cases (firm_id, client_id, set_version, case_id, split, about, words, expected_account, written_by) VALUES ($1, $2, 1, $3, $4, $5, $6, $7, 'rev')", [books.firmId, books.clientId, id, split, about, words, expected]);
}
/** Everything in a table, as one fingerprint: "byte for byte the same". */
export const printOf = async (w: World, table: string) => sha256Hex(JSON.stringify((await w.q(`SELECT to_jsonb(t)::text AS r FROM ${table} t ORDER BY 1`)).map((r) => r.r)));
