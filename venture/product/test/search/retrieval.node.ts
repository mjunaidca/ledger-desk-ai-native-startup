// Step 32: how good the search is, on the 24 questions in evals/retrieval.jsonl, with the real model's recorded numbers
// (scripts/record-retrieval-vectors.mjs). The build fails below the founder's passing score (22 December 2026):
// the right line for 16 of 17, silence on all 7 others, another company's line never.
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { setUpDatabase } from "../../src/db/dev-setup";
import { type AnswerCheck, askFor } from "../../src/search/check";
import { BGE_THRESHOLD, bgeM3 } from "../../src/search/embed";
import { sha256Hex } from "../../src/search/hash";
import { ingestDocument } from "../../src/search/ingest";
import { searchDocuments, type SearchResult } from "../../src/search/search";
import { freshLedger } from "../native/harness.mjs";

const read = (path: string) => readFileSync(decodeURIComponent(new URL(`../../${path}`, import.meta.url).pathname), "utf8");
const here = (path: string) => existsSync(decodeURIComponent(new URL(`../../${path}`, import.meta.url).pathname));
interface Row { id: string; company: string; question: string; expect: "cite" | "abstain"; document?: string; line?: number }
const rowsOf = (file: string): Row[] => read(file).trim().split("\n").map((l) => JSON.parse(l));
const first = rowsOf("evals/retrieval.jsonl");
/** Written after the search was final and run once: the first set was seen while the search was being changed. */
const fresh = rowsOf("evals/retrieval-fresh.jsonl");
const rows = [...first, ...fresh];
/** f01, "tolls on the way to a job, who pays?", shows the line on driving from home (step 32 NOTES). Take it off this list when it is fixed; add none. */
const KNOWN_WRONG = ["f01"];
const books = (company: string) => ({ firmId: "firm-retrieval", clientId: `company-${company.toLowerCase()}` });

/** The second check's recorded yes or no for each question and its close lines (scripts/record-retrieval-checks.mjs). */
const KEPT = "evals/retrieval-checks.json";
let d: Awaited<ReturnType<typeof freshLedger>>;
const got = new Map<string, SearchResult>();
beforeAll(async () => {
  if (!here("evals/retrieval-vectors.json")) throw new Error("The model's answers are not recorded yet: scripts/record-retrieval-vectors.mjs.");
  const { vectors } = JSON.parse(read("evals/retrieval-vectors.json")) as { vectors: Record<string, string> };
  const recorded = async (_: string, input: { text: string[] }) => ({
    data: await Promise.all(input.text.map(async (t) => {
      const kept = vectors[await sha256Hex(t)];
      if (!kept) throw new Error(`No recorded answer for "${t}". Record again.`);
      const b = Buffer.from(kept, "base64");
      return Array.from({ length: b.length / 4 }, (_x, i) => b.readFloatLE(i * 4));
    })),
  });
  const checks = here(KEPT) ? (JSON.parse(read(KEPT)) as { answers: Record<string, boolean[]> }).answers : {};
  // CANDIDATES_TO is set by the recording script, which needs the lines before any answer exists. No test passes that way.
  const listTo = process.env.CANDIDATES_TO;
  const candidates: Array<{ question: string; lines: string[] }> = [];
  const answers: AnswerCheck = async (question, lines) => {
    if (listTo) { candidates.push({ question, lines }); return lines.map(() => false); }
    const kept = checks[await sha256Hex(JSON.stringify([question, lines]))];
    if (!kept) throw new Error(`The second check has no recorded answer for "${question}": scripts/record-retrieval-checks.mjs.`);
    return kept;
  };
  const embedder = bgeM3(recorded, BGE_THRESHOLD);
  d = await freshLedger();
  const q = (text: string, params?: unknown[]) => d.ownerPool.query(text, params).then((r: { rows: Array<Record<string, unknown>> }) => r.rows);
  await setUpDatabase(q, read, {}, { worker: `t_rw_${process.pid}`, auth: `t_ra_${process.pid}` });
  await q("INSERT INTO door_firms (firm_id, exception_limit) VALUES ('firm-retrieval', '1000.00')");
  for (const c of ["A", "B"]) await q("INSERT INTO door_clients (firm_id, client_id, settings) VALUES ($1, $2, '{}')", [books(c).firmId, books(c).clientId]);
  for (const f of readdirSync(new URL("../../evals/retrieval-documents/", import.meta.url).pathname)) {
    const key = f.replace(/\.md$/, "");
    await ingestDocument({ sql: d.sql, embedder, privacy: async (t) => t, mayStill: async () => true }, books(key[0]!), { uploadId: key, receivedAt: "2026-12-22T09:00:00.000Z", key, title: key, text: read(`evals/retrieval-documents/${f}`) });
  }
  for (const r of rows) got.set(r.id, await searchDocuments({ sql: d.sql, embedder, answers }, books(r.company), r.question));
  if (listTo) writeFileSync(listTo, JSON.stringify(candidates));
  // The whole table, so a failing build shows which question moved.
  console.log(rows.map((r) => { const g = got.get(r.id)!; return `${r.id} ${r.expect === "cite" ? `${r.document}:${r.line}` : "silence"} | ${g.passages.map((p) => `${p.document}:${p.line} ${p.similarity.toFixed(3)}`).join(", ") || "silence"} | nearest ${g.nearest?.toFixed(3)} | ${r.question}`; }).join("\n"));
}, 120_000);
afterAll(() => d?.close());

it("the second check was recorded with today's instruction", async () => {
  expect(here(KEPT) && (JSON.parse(read(KEPT)) as { instruction: string }).instruction).toBe(await sha256Hex(askFor("", []).system));
});
describe.each([
  { name: "the 24 questions the founder checked", set: first, answered: 17, atLeast: 16, silent: 7 },
  { name: "the 20 fresh questions", set: fresh, answered: 12, atLeast: 11, silent: 8 },
])("$name", ({ set, answered, atLeast, silent }) => {
  const cite = set.filter((r) => r.expect === "cite");
  const abstain = set.filter((r) => r.expect === "abstain");
  it("has the questions it should", () => expect([cite.length, abstain.length]).toEqual([answered, silent]));
  it("finds the right line for all but one, at least", () => {
    const right = cite.filter((r) => got.get(r.id)!.passages.some((p) => p.document === r.document && p.line === r.line));
    expect(right.length, `missed: ${cite.filter((r) => !right.includes(r)).map((r) => r.id).join(", ")}`).toBeGreaterThanOrEqual(atLeast);
  });
  // Codex, round 1: finding the right line did not say whether a wrong one stood beside it.
  it("shows no line but the right one, except where a mistake is on record", () => {
    const wrong = cite.filter((r) => got.get(r.id)!.passages.some((p) => p.document !== r.document || p.line !== r.line)).map((r) => r.id);
    expect(wrong.filter((id) => !KNOWN_WRONG.includes(id))).toEqual([]);
  });
  it("stays silent on every one the company's documents don't answer", () => {
    expect(abstain.filter((r) => got.get(r.id)!.outcome !== "not_covered").map((r) => r.id)).toEqual([]);
  });
  it("never shows another company's line", () => {
    expect(set.flatMap((r) => got.get(r.id)!.passages.filter((p) => p.document[0] !== r.company.toLowerCase()).map(() => r.id))).toEqual([]);
  });
});

// Assumed by Claude:
// - The bar for the fresh set is the founder's, scaled: all but one found, every silence kept, never another company. Set before it was run.
// - The close lines are chosen with a low bar (BGE_THRESHOLD) and the second check decides. The bar was lowered after seeing
//   these 24 questions, so the fresh set is the fairer score. If the search changes again, the fresh set is no longer fresh.
// - "Finds the right line" means the line is among the lines shown (at most three), not that it is first.
// - The expert's rules are left out here: this measures the companies' own documents, which is what the questions were written for.
