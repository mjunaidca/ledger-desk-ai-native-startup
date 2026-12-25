// Step 44: the staging showing, rehearsed whole on a throwaway database: the second sample client, three made-up months, a
// recorded dream, a reviewer's own test case, a passkey yes, a release on trial, and the open month's line asked about with the
// suggestion. No model is asked.
import { afterEach, expect, it } from "vitest";
import { bucketOf, jobOf, seedLessonMonths } from "../../src/db/dev-lesson";
import { nativeLedgerAdapter } from "../../src/dsor/adapters";
import { createDoor } from "../../src/dsor/door";
import { postgresStore } from "../../src/dsor/records/postgres-store";
import { runDream } from "../../src/learning/dream";
import { runGate } from "../../src/learning/gate";
import { checkRelease } from "../../src/learning/releases";
import { suggesterOver } from "../../src/learning/suggest";
import { whatNeedsMe } from "../../src/needs/needs";
import { findMisfiled } from "../../src/prepare/reclassify";
import { admittedRules } from "../../src/rules/admitted";
import { addSampleClient } from "../../src/sample/add";
import { SAMPLE_WORK_CLIENT_ID } from "../../src/sample/template";
import { testEmbedder } from "../../src/search/embed";
import { testClean } from "../privacy/kit";
import { addCaseBy, approveLesson, makeRelease, startCanary } from "./as-person";
import { type World, world } from "./kit";
import { settings } from "./release-kit";

const open: World[] = [];
afterEach(async () => { for (const w of open.splice(0)) await w.close(); });
const NOW = new Date("2026-12-25T06:00:00Z");

/** A firm whose sample month falls in the first trial, or doesn't, as the test asks. */
async function firm(inTrial: boolean) {
  const w = await world();
  open.push(w);
  let id = "";
  for (let i = 0; !id; i++) if ((await bucketOf(`show-${i}`, 1, jobOf(`show-${i}`, "2026-11"))) < 5_000 === inTrial) id = `show-${i}`;
  const at = NOW.toISOString();
  await w.q(`INSERT INTO organization (id, name, slug, "createdAt") VALUES ($1, 'Made-up Show Firm', $1, $2)`, [id, at]);
  for (const [u, role] of [["owner", "owner"], ["rev", "reviewer"], ["prep", "preparer"]]) {
    await w.q(`INSERT INTO "user" (id, name, email, "emailVerified", "createdAt", "updatedAt") VALUES ($1, $1, $1 || '@example.test', true, $2, $2)`, [`${u}-${id}`, at]);
    await w.q(`INSERT INTO member (id, "organizationId", "userId", role, "createdAt") VALUES ($1, $2, $1, $3, $4)`, [`${u}-${id}`, id, role, at]);
  }
  expect(await addSampleClient(w.d.records, id, `owner-${id}`, NOW, "second")).toMatchObject({ ok: true, added: true, month: "2026-11" });
  await settings(w, id, { canary_percent: 50 });
  return { w, id, rev: `rev-${id}`, books: { firmId: id, clientId: SAMPLE_WORK_CLIENT_ID } };
}
/** As the script does it: one transaction, kept whole or not at all. The ledger checks that an entry balances only when it ends. */
async function seed(w: World, firmId: string) {
  const c = await w.d.ownerPool.connect();
  try {
    await c.query("BEGIN");
    const out = await seedLessonMonths((t, p) => c.query(t, p).then((r: { rows: Array<Record<string, unknown>> }) => r.rows), firmId);
    await c.query("COMMIT");
    return out;
  } catch (e) {
    await c.query("ROLLBACK");
    throw e;
  } finally { c.release(); }
}
type Firm = Awaited<ReturnType<typeof firm>>;
const deps = ({ w }: Firm) => {
  const store = postgresStore(w.d.records);
  const door = createDoor({ store, adapterFor: () => nativeLedgerAdapter(w.sql.ledger), rules: admittedRules(), linkSecret: "test-only-link-secret-0123456789abcdef", now: () => NOW });
  const suggest = suggesterOver({ sql: w.sql.ledger, clean: testClean, embedder: () => testEmbedder() });
  return { door, store, suggest };
};
const asked = ({ id, rev }: Firm) => [{ userId: rev, firmId: id, roles: ["reviewer"], kind: "human" }, { clientId: SAMPLE_WORK_CLIENT_ID, month: "2026-11" }] as const;
const ask = async (f: Firm) => (await findMisfiled(deps(f), { ...asked(f)[0], roles: ["reviewer"] }, asked(f)[1])).questions;
/** What the month screen in Claude or ChatGPT is given, which is not the text above. */
const onScreen = async (f: Firm) => {
  const r = await whatNeedsMe(deps(f), { ...asked(f)[0], roles: ["reviewer"] }, asked(f)[1]);
  if (!r.ok) throw new Error("The month could not be read.");
  return Object.fromEntries(r.view.questions.map((q) => [q.id, q.suggestion]));
};
/** Everything after the months: the AI's part from a written answer, and each of the reviewer's acts with their own sign-in. */
async function lessonOnTrial({ w, id, rev, books }: Firm) {
  await addCaseBy(w.sql, books, rev, { about: "sample fuel stop", words: "SAMPLE FUEL STOP 0412 van", expected: "62100" });
  const { candidates } = await runDream({ sql: w.sql, ask: async () => ({ model: "written", text: '{"lessons":[{"match":["sample","fuel","stop"],"account":"62100"}]}', costMicros: 0n }) }, books, { dreamId: "show", now: NOW });
  expect(candidates).toHaveLength(1);
  expect((await runGate({ sql: w.sql, clean: testClean, judge: async () => ({ model: "written-judge", text: '{"ok":true,"why":"One supplier."}', costMicros: 0n }) }, books, candidates[0]!, "show")).result).toBe("passed");
  await approveLesson({ sql: w.sql, clean: testClean, embedder: testEmbedder() }, books, { candidateId: candidates[0]!, by: rev });
  const no = await makeRelease(w.sql, id, rev);
  expect((await checkRelease({ sql: w.sql, clean: testClean }, id, no)).passed).toBe(true);
  await startCanary(w.sql, id, { no, over: 0, by: rev });
}

it("three made-up months, one lesson a reviewer approved, and the open month's line comes back with the suggestion", async () => {
  const f = await firm(true);
  const seeded = await seed(f.w, f.id);
  expect(seeded).toMatchObject({ openMonth: "2026-11", months: ["2026-08", "2026-09", "2026-10"], kept: 3, nextRelease: 1 });
  expect((await seed(f.w, f.id)).kept).toBe(0);
  // Balanced, added once, and nothing else in the books moved.
  expect(await f.w.q("SELECT count(*)::int AS n, sum(l.amount)::text AS total FROM ledger_lines l JOIN ledger_entries e USING (entry_id) WHERE e.firm_id = $1 AND e.idempotency_key = 'made-up-lesson-line'", [f.id])).toEqual([{ n: 2, total: "0.00" }]);
  await lessonOnTrial(f);
  const said = (await ask(f)).find((x) => x.startsWith("Line L6 "));
  expect(said).toContain("Suggestion from past months: the reviewer filed lines like this to 62100 in 2026-08, 2026-09, 2026-10");
  // The month screen gets it too, on that line only.
  const screen = await onScreen(f);
  // The screen puts "Suggested:" in front, so our own opening words are left out.
  expect(screen["line:L6"]).toMatch(/^the reviewer filed lines like this to 62100 in 2026-08, 2026-09, 2026-10\. It is only a suggestion/);
  expect(screen["line:L4"]).toBeNull();
  // Shown only: the line is still where it was.
  expect(await f.w.q("SELECT account FROM ledger_lines WHERE firm_id = $1 AND line_ref = 'L6'", [f.id])).toEqual([{ account: "14900" }]);
});

it("the number it works out is the database's own, and a month outside the trial shows no suggestion", async () => {
  const f = await firm(false);
  const { bucket } = await seed(f.w, f.id);
  expect(bucket).toBe(Number((await f.w.q("SELECT release_bucket($1, 1, $2) AS b", [f.id, jobOf(f.id, "2026-11")]))[0]!.b));
  await lessonOnTrial(f);
  expect((await ask(f)).join("\n")).toMatch(/Which account does it belong to(?![\s\S]*Suggestion)/);
});

it("it refuses a firm without the sample client, a client that is not the sample, and a month already opened, and writes nothing", async () => {
  const f = await firm(true);
  await expect(seed(f.w, "learn-a")).rejects.toThrow(/no second sample client/);
  await ask(f);
  await expect(seed(f.w, f.id)).rejects.toThrow(/already opened/);
  await f.w.q("DELETE FROM release_jobs WHERE firm_id = $1", [f.id]).catch(() => undefined);
  await f.w.q("UPDATE door_clients SET settings = settings - 'sample' WHERE firm_id = $1", [f.id]);
  await expect(seed(f.w, f.id)).rejects.toThrow(/no second sample client/);
  expect(await f.w.q("SELECT 1 FROM experience WHERE firm_id = $1", [f.id])).toEqual([]);
});

// Assumed by Claude:
// - The written answer gives the supplier's whole name, as the instructions now ask. What the real AI proposes on staging is seen there, not here.
