// Step 19's open point, closed on 27 December 2026: somebody changes which system a client's books are kept in while the month is
// under way. The month stops and says why, before it drafts from the first books' figures. An entry already drafted is covered in
// second-review.test.ts, finding 1. Everything is made up.
import { runInDurableObject } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import type { WorkStep } from "../../src/month/contract";
import { MonthLinks } from "../../src/month/links";
import { MonthDesk } from "../../src/month/work";
import { memoryCaseFile } from "../../src/ssor/case-file";
import { AI, CLIENT_1, FIRM_A, LINK_SECRET, MONTH, NOW, proposed, REVIEWER, routineEntry, RULES, world } from "../kit";
import { coordinator } from "../month-kit";

const KEY = { firmId: FIRM_A, clientId: CLIENT_1, month: MONTH };
/** A month whose books were read, with one entry drafted. `move` changes the client's setting, as a script or a person at the database could. */
const withMonth = (fn: (m: Awaited<ReturnType<typeof build>>) => Promise<void>) =>
  runInDurableObject(coordinator(`firm-moved-${crypto.randomUUID()}`) as DurableObjectStub, async (_o, state) => fn(await build(state.storage.sql)));
async function build(sql: SqlStorage) {
  const w = await world();
  const caseFile = memoryCaseFile(() => NOW);
  await caseFile.openMatter(KEY, NOW.toISOString());
  let moved = false;
  const client = w.store.client.bind(w.store);
  w.store.client = async (...a) => { const c = await client(...a); return c && moved ? { ...c, adapter: "quickbooks-online" } : c; };
  const doorSaw: string[] = [];
  const door = new Proxy(w.door, { get: (t, p) => { const f = Reflect.get(t, p); return typeof f === "function" ? (...a: unknown[]) => (doorSaw.push(String(p)), f.apply(t, a)) : f; } });
  const desk = new MonthDesk(KEY, { door, settler: {} as never, store: w.store, caseFile, ai: AI, reviewer: REVIEWER, rulebookVersion: RULES.version, linkSecret: LINK_SECRET, now: () => NOW, documents: [], prepared: [routineEntry()], links: new MonthLinks(sql), mayWork: () => ({ ok: true }) } as never);
  await desk.run("read-books");
  const p = await proposed(w, routineEntry({ memo: "Drafted before" }));
  doorSaw.length = 0;
  return { w, p, desk, doorSaw, move: (to: boolean) => void (moved = to) };
}

describe("a client's books system is changed in the middle of a month", () => {
  it.each(["prove-balances", "prepare-entries"] as WorkStep[])("%s stops the month, says why, and leaves the entry as it is", (step) =>
    withMonth(async (m) => {
      m.move(true);
      expect((await m.desk.run(step)).halt).toMatchObject({ state: "stopped", reason: expect.stringMatching(/another system now than when this month was read.*set back/) });
      expect(m.doorSaw.filter((c) => c !== "month")).toEqual([]);
      expect((await m.w.store.proposal(FIRM_A, m.p.id))?.state).toBe("PENDING_APPROVAL");
    }));
  it("set back again, the month goes on", () =>
    withMonth(async (m) => {
      m.move(true);
      expect((await m.desk.run("prove-balances")).halt).toBeDefined();
      m.move(false);
      expect((await m.desk.run("prove-balances")).halt).toBeUndefined();
    }));
  it("a month that nobody changed is left alone", () =>
    withMonth(async (m) => { expect((await m.desk.run("prove-balances")).halt).toBeUndefined(); }));
});

// Assumed by Claude:
// - None.
