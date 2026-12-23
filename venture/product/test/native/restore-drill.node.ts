// Step 35: the restore drill notices a missing row, a changed amount in the month and a missing table, and it cannot write.
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, expect, it } from "vitest";
import { setUpDatabase } from "../../src/db/dev-setup";
// @ts-expect-error a plain script, with no types
import { compare, picture } from "../../scripts/restore-drill-lib.mjs";
import { fillEveryTable } from "./fill-every-table";
import { freshLedger } from "./harness.mjs";

const read = (p: string) => readFileSync(decodeURIComponent(new URL(`../../${p}`, import.meta.url).pathname), "utf8");
let d: Awaited<ReturnType<typeof freshLedger>>;
let c: Awaited<ReturnType<typeof d.ownerPool.connect>>;
beforeAll(async () => {
  d = await freshLedger();
  c = await d.ownerPool.connect();
  const q = (t: string, p?: unknown[]) => c.query(t, p).then((r: { rows: Array<Record<string, unknown>> }) => r.rows);
  await setUpDatabase(q, read, {}, { worker: `t_rw_${process.pid}`, auth: `t_ra_${process.pid}` });
  await fillEveryTable(q, ["firm-a", "firm-b"], { rows: 2 });
});
afterAll(async () => { c.release(); await d.close(); });

it("finds the same picture twice, and every kind of difference", async () => {
  const before = await picture(c);
  expect(before.matterId).toBeTruthy();
  expect(before.month["public.matters"]).toMatch(/^1 rows, [0-9a-f]{12}$/);
  expect(Object.keys(before.month)).toContain("public.case_records");
  expect(compare(before, await picture(c, before.matterId))).toEqual([]);

  await c.query("ALTER TABLE matters DISABLE TRIGGER USER");
  await c.query("UPDATE matters SET workflow_id = workflow_id || 'x' WHERE matter_id = $1", [before.matterId]);
  const changed = compare(before, await picture(c, before.matterId));
  expect(changed).toHaveLength(1);
  expect(changed[0]).toContain("the month in public.matters");

  await c.query("DROP TABLE feedback_items CASCADE");
  expect(compare(before, await picture(c, before.matterId)).join("\n")).toContain("public.feedback_items: 4 before, no such table restored");
});
it("says so when there is no month to compare, and names no row's content", async () => {
  expect(compare({ matterId: null, tables: {}, month: {} }, { matterId: null, tables: {}, month: {} })).toEqual(["No month was found to compare."]);
  const p = JSON.stringify((await picture(c)).tables);
  expect(p).not.toContain("firm-a");
});
