import { READ_UP_TO } from "../../src/support/read-mark";
import { FILE } from "./feeds";
// Step 46: the order of one waking of the desk, and what it does when a look fails.
import { env } from "cloudflare:test";
import { expect, it, vi } from "vitest";
import { runDesk } from "../../src/operations/look";
import { registered } from "../../src/operations/register";
import { MIN, START, world } from "./world";

const spend = { mayStart: async () => ({ ok: true as const }), recordUsage: async () => ({ allowed: true, month: "2026-12" }) };
it("each worker looks once in a half hour; one that fails doesn't stop the other, and the daily line names it", () => world(async (w) => {
  const looked: string[] = [];
  let down = false;
  const looks = { support_sort: async () => { looked.push("support"); if (down) throw new Error("the store is down"); }, late_months: async () => void looked.push("months") };
  const wake = (m: number) => (w.at(m), runDesk(env, w.desk, { firmId: "us", now: () => START + m * MIN, spend }, looks));
  await Promise.all([wake(0), wake(0)]);
  expect(looked).toEqual(["support", "months"]);
  await wake(29);
  expect(looked).toHaveLength(2);
  down = true;
  for (let m = 30; m <= 18 * 60; m += 30) await wake(m);
  expect(w.sent).toHaveLength(2);
  expect(w.sent[1]).toContain("messages from the support page: 0 done alone, 0 for you. IT HAS NOT BEEN ABLE TO LOOK SINCE 2026-12-24 09:00 UTC.");
  expect(w.sent[1]).toMatch(/months that are late or stopped: .* Last look 2026-12-25 03:00 UTC\./);
}, [...registered(env)], START, ["founder"]));
it("with no store and no database, both looks fail and it is said, never passed over in silence", () => world(async (w) => {
  await runDesk({ ...env, EVIDENCE: undefined, RECORDS_DB: undefined } as unknown as Env, w.desk, { firmId: "us", now: () => START, spend });
  expect(w.sent[0]!.match(/IT HAS NEVER BEEN ABLE TO LOOK\./g)).toHaveLength(2);
}, [...registered(env)], START, ["founder"]));
it("a pile of support messages never holds up the late months: both look side by side", () => world(async (w) => {
  const looked: string[] = [];
  let let_go = () => {};
  const looks = { support_sort: () => new Promise<void>((ok) => { let_go = ok; }), late_months: async () => void looked.push("months") };
  const run = runDesk(env, w.desk, { firmId: "us", now: () => START, spend }, looks);
  await new Promise((r) => setTimeout(r, 20));
  const seen = [...looked];
  let_go(); await run;
  expect(seen).toEqual(["months"]);
}, [...registered(env)], START, ["founder"]));
it("the daily line stops naming what the founder has marked as read", () => world(async (w) => {
  await w.desk.take("support_sort", "2026-12-23/01", FILE(4, "looks"));
  await w.desk.take("support_sort", "2026-12-24/01", FILE(4, "looks"));
  const EVIDENCE = { get: async (k: string) => (k === READ_UP_TO ? new Response("2026-12-23/01") : null) };
  await runDesk({ ...env, EVIDENCE } as unknown as Env, w.desk, { firmId: "us", now: () => START, spend }, { support_sort: async () => undefined });
  expect(w.sent.at(-1)).toContain("small: 2026-12-24/01. They stay");
}, [...registered(env)], START, ["founder"]));
it("the log says how the daily line ended, once, and never what it said", () => world(async (w) => {
  const log = vi.spyOn(console, "log").mockImplementation(() => {});
  const wake = (m: number) => (w.at(m), runDesk(env, w.desk, { firmId: "us", now: () => START + m * MIN, spend }, { support_sort: async () => undefined }));
  w.mail.founder = "refused"; await wake(0);
  delete w.mail.founder; await wake(5); await wake(10);
  const said = log.mock.calls.map(([l]) => JSON.parse(String(l)) as { event: string }).filter((l) => l.event === "operations_daily_line");
  log.mockRestore();
  expect(said).toEqual([{ event: "operations_daily_line", sent: "refused" }, { event: "operations_daily_line", sent: "yes" }]);
}, [...registered(env)], START, ["founder"]));
// Assumed by Claude: none.
