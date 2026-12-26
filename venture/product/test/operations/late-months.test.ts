// Step 46: the worker that watches for late months. It decides by rule, so its "recorded answers" are the rule's own.
import { describe, expect, it } from "vitest";
import work from "../../src/month/work.ts?raw";
import { rule } from "../../src/operations/contract";
import { answerFor, lateMonths, lookAtMonths, NEWS_MS, OWN_STOPS, signals } from "../../src/operations/late-months";
import { NOT_PREPARED_SAY } from "../../src/month/prepare";
import { type MadeUpMonth, months } from "./feeds";
import { MIN, START, world } from "./world";

const month = (over: Partial<MadeUpMonth>): MadeUpMonth => ({ firmId: "firm-private-name", clientId: "client-private-name", state: "started", movedAt: START - 31 * MIN, ...over });
const signal = async (over: Partial<MadeUpMonth>) => (await signals(months([month(over)], () => START).deps)).map(({ state, why }) => `${state}/${why}`)[0];
const does = (s: Parameters<typeof answerFor>[0]) => { const r = rule(lateMonths, answerFor(s)); return r.kind === "hand_over" ? `${r.reason} ${r.path.to} ${r.path.minutes} ${r.path.then}` : `${r.kind} ${r.action}`; };

it("each kind of stuck month goes where the contract says", () => {
  expect(does({ item: "x", state: "unknown", why: "other" })).toBe("entry_outcome_unknown founder 30 assistant");
  expect(does({ item: "x", state: "late", why: "other" })).toBe("month_late founder 60 assistant");
  expect(does({ item: "x", state: "stopped", why: "not_prepared" })).toBe("month_not_prepared founder 60 assistant");
  expect(does({ item: "x", state: "stopped", why: "other" })).toBe("month_stopped founder 60 assistant");
  for (const why of ["stop_switch", "paused", "budget"] as const) expect(does({ item: "x", state: "stopped", why })).toBe("do note_firms_own_stop");
});
it.each(["restart_month", "end_month", "resume_month", "tell_firm", "post_entry"])("never lets it %s", (action) => expect(rule(lateMonths, JSON.stringify({ next: "act", action, details: {} }))).toMatchObject({ reason: "outside_contract" }));

describe("what it sees", () => {
  it.each([
    [{ movedAt: START - 29 * MIN }, undefined], [{}, "late/other"], [{ state: "starting" }, "late/other"],
    [{ state: "waiting_approval" }, undefined], [{ state: "finished" }, undefined],
    [{ state: "stopped", reason: OWN_STOPS.stop_switch }, "stopped/stop_switch"], [{ state: "stopped", reason: `${OWN_STOPS.paused} A reviewer can let it go on.` }, "stopped/paused"], [{ state: "stopped", reason: OWN_STOPS.budget }, "stopped/budget"],
    [{ state: "stopped", reason: `${NOT_PREPARED_SAY} More.` }, "stopped/not_prepared"], [{ state: "stopped", reason: "The posting step failed." }, "stopped/other"], [{ state: "stopped" }, "stopped/other"],
    [{ state: "stopped", movedAt: START - NEWS_MS }, undefined], [{ state: "outcome_unknown", movedAt: START - 30 * NEWS_MS }, "unknown/other"],
  ] as Array<[Partial<MadeUpMonth>, string | undefined]>)("%j gives %s", async (over, want) => expect(await signal(over)).toBe(want));
  it("the three own stops are the words that the month's work really writes", () => {
    for (const say of Object.values(OWN_STOPS)) expect(work).toContain(`"${say}`);
  });
  it("is a job number, a state and one word: no firm, client, amount or anyone's words", () => world(async (w) => {
    const m = months([month({ state: "stopped", reason: "Dana paid $4,812.20 to Private Fuel Co" })], () => START);
    const [s] = await signals(m.deps);
    expect(Object.keys(s!).sort()).toEqual(["item", "state", "why"]);
    expect(s!.item).toMatch(/^month-[0-9a-f]{32}\/stopped\/\d+$/);
    await lookAtMonths(m.deps, w.desk);
    expect(JSON.stringify([w.desk.cases(), w.sent])).not.toMatch(/private|dana|4,812/i);
    expect(w.desk.cases()).toMatchObject([{ reason: "month_stopped" }]);
  }, [lateMonths], START, ["founder"]));
});

it("a stuck month is told once; one that moved and got stuck again is new", () => world(async (w) => {
  const list = [month({})];
  const m = months(list, () => START);
  for (let i = 0; i < 3; i++) await lookAtMonths(m.deps, w.desk);
  expect(w.sent).toHaveLength(1);
  list[0] = month({ state: "stopped", movedAt: START - MIN, reason: "x" });
  await lookAtMonths(m.deps, w.desk);
  expect(w.desk.cases().map((c) => c.reason)).toEqual(["month_stopped", "month_late"]);
}, [lateMonths], START, ["founder"]));
it("while it is paused, a stuck month still reaches the founder", () => world(async (w) => {
  w.may.now = { allow: false, reason: "paused" };
  await lookAtMonths(months([month({})], () => START).deps, w.desk);
  expect(w.desk.cases()).toMatchObject([{ reason: "month_late", holder: "founder" }]);
}, [lateMonths], START, ["founder"]));

// A second reading, 25 December 2026: twelve late months and then an unknown outcome left the last one only on the page for a week.
it("an entry with an unknown outcome is told at once, behind a flood of late months, and named first in the daily line", () => world(async (w) => {
  const list = Array.from({ length: 12 }, (_, i) => month({ clientId: `c${i}` }));
  await lookAtMonths(months(list, () => START).deps, w.desk);
  await lookAtMonths(months([month({ clientId: "last", state: "outcome_unknown" })], () => START).deps, w.desk);
  await w.desk.tick();
  expect(w.sent.at(-1)).toContain("URGENT. Ledger Desk, case 13.");
  w.at(18 * 60); await w.desk.tick(); await w.desk.daily();
  expect(w.sent.at(-1)).toContain("13 past their time (case 13 entry outcome unknown, case 1 month late,");
}, [lateMonths], START, ["founder"]));

it("a look that found a stuck month and could tell nobody does not count, and the daily line says why", () => world(async (w) => {
  await expect(lookAtMonths(months([month({})], () => START).deps, w.desk)).rejects.toThrow(/no case could be opened/);
  expect(w.desk.cases()).toEqual([]);
  w.at(18 * 60); await w.desk.daily();
  expect(w.sent.at(-1)).toMatch(/IT CAN'T TAKE ANY WORK: .*there is no address for that role/);
}, [lateMonths], START, []));

// Assumed by Claude: the case file is a stand-in here; the real one is read in test/cross-tenant/our-company.node.ts.
