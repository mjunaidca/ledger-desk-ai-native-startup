// Step 46: the order of one waking of the desk, and what it does when a look fails.
import { env } from "cloudflare:test";
import { expect, it } from "vitest";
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
// Assumed by Claude: none.
