// Step 46: the desk inside a real coordinator object (its own SQLite), with a made-up operation, clock and mailbox.
import { beforeEach, describe, expect, it } from "vitest";
import type { Case } from "../../src/operations/case";
import { MOST_AN_HOUR } from "../../src/operations/desk";
import { BUY, OUTCOMES, plants, SICK, WATER } from "./kit";
import { EXPERT, FOUNDER, HELPER, human, MIN, START, type World, world } from "./world";

const to = (w: World) => w.sent.map((s) => s.split(":")[0]);
beforeEach(() => { OUTCOMES.done = []; OUTCOMES.next = "ok"; delete OUTCOMES.wait; });

describe("work a worker may do alone", () => {
  it("is done once, also when the same item comes twice, at once or later, even with another answer", () => world(async (w) => {
    await Promise.all([w.desk.take("sample_plants", "i-1", WATER), w.desk.take("sample_plants", "i-1", WATER)]);
    expect(await w.again().take("sample_plants", "i-1", BUY)).toEqual({ ok: true, act: "done", caseNumber: null });
    expect(OUTCOMES.done).toEqual(['water_plant {"plant":"fern"} operation:sample_plants:i-1']);
    expect(w.sent).toEqual([]);
  }));
  it("is not started again when the object died in the middle: after five minutes a person looks", () => world(async (w) => {
    OUTCOMES.wait = new Promise(() => {});
    void w.desk.take("sample_plants", "i-1", WATER);
    await Promise.resolve();
    delete OUTCOMES.wait;
    w.at(4);
    await w.again().tick();
    expect(w.sent).toEqual([]);
    w.at(5);
    await w.again().tick();
    expect(w.desk.cases()).toMatchObject([{ reason: "unknown_outcome", action: null }]);
    expect(OUTCOMES.done).toEqual([]);
    expect(to(w)).toEqual(["helper"]);
  }));
  it("goes to a person when it fails, and is never tried again when nobody knows", () => world(async (w) => {
    OUTCOMES.next = "not_done";
    expect(await w.desk.take("sample_plants", "i-1", WATER)).toMatchObject({ act: "failed", caseNumber: 1 });
    OUTCOMES.next = "unknown";
    expect(await w.desk.take("sample_plants", "i-2", WATER)).toMatchObject({ act: "unknown", caseNumber: 2 });
    w.at(24 * 60);
    await w.desk.tick();
    expect(OUTCOMES.done).toHaveLength(1);
    expect(w.sent[1]).toContain("Nobody knows whether an action was done");
  }));
  it("waits while the worker is paused, goes on after, and is not done late after a day", () => world(async (w) => {
    await w.desk.take("sample_plants", "i-1", BUY);
    await w.desk.take("sample_plants", "i-2", BUY);
    w.may.now = { allow: false, reason: "paused" };
    expect(await w.desk.answer(1, "approved", FOUNDER)).toEqual({ ok: true, state: "approved", act: "ready" });
    expect(OUTCOMES.done).toEqual([]);
    w.may.now = { allow: true };
    await w.desk.tick();
    expect(OUTCOMES.done).toHaveLength(1);
    w.may.now = { allow: false, reason: "paused" };
    await w.desk.answer(2, "approved", FOUNDER);
    w.at(24 * 60);
    w.may.now = { allow: true };
    await w.desk.tick();
    expect(OUTCOMES.done).toHaveLength(1);
    expect(w.desk.cases()[0]).toMatchObject({ n: 3, reason: "failed" });
  }));
  it("a paused worker and a faulty contract take nothing", async () => {
    await world(async (w) => {
      w.may.now = { allow: false, reason: "paused" };
      expect(await w.desk.take("sample_plants", "i-1", WATER)).toEqual({ ok: false, reason: "paused" });
      expect(await w.desk.take("close", "i-1", WATER)).toMatchObject({ ok: false });
    });
    await world(async (w) => {
      expect(await w.desk.take("sample_plants", "i-1", WATER)).toMatchObject({ ok: false, reason: expect.stringContaining("fault") });
      expect(OUTCOMES.done).toEqual([]);
    }, [plants({ alone: ["water_plant", "sell_plant"] })]);
  });
});

describe("work that needs a yes", () => {
  it("is done once after the yes, exactly as shown, however often the yes comes", () => world(async (w) => {
    await w.desk.take("sample_plants", "i-1", BUY);
    expect(OUTCOMES.done).toEqual([]);
    expect(w.desk.cases()[0]).toMatchObject({ action: "buy_plant", details: { plant: "cactus", dollars: 12 }, state: "open" });
    await Promise.all([w.desk.answer(1, "approved", FOUNDER), w.again().answer(1, "approved", FOUNDER)]);
    expect(await w.desk.answer(1, "approved", FOUNDER)).toEqual({ ok: true, state: "approved", act: "done" });
    expect(OUTCOMES.done).toEqual(['buy_plant {"plant":"cactus","dollars":12} operation:sample_plants:i-1']);
    expect(await w.desk.answer(1, "refused", FOUNDER)).toMatchObject({ ok: false, status: 409, reason: "This case was already answered: approved." });
  }));
  it("is not done after a no, nor when the time is up", () => world(async (w) => {
    await w.desk.take("sample_plants", "i-1", BUY);
    await w.desk.take("sample_plants", "i-2", BUY);
    await w.desk.answer(1, "refused", FOUNDER);
    expect(await w.desk.answer(1, "approved", FOUNDER)).toMatchObject({ ok: false, status: 409 });
    for (const m of [60, 120, 2000, 20_000]) { w.at(m); await w.desk.tick(); }
    expect(OUTCOMES.done).toEqual([]);
    expect(w.desk.cases()[0]).toMatchObject({ n: 2, state: "open" });
  }));
  it("only a person who was asked can say yes, never an AI", () => world(async (w) => {
    await w.desk.take("sample_plants", "i-1", BUY);
    for (const who of [HELPER, EXPERT, { ...FOUNDER, kind: "ai" }, human("u-x")]) expect(await w.desk.answer(1, "approved", who)).toMatchObject({ ok: false, status: 403 });
    expect(OUTCOMES.done).toEqual([]);
    w.at(60);
    await w.desk.tick();
    expect(await w.desk.answer(1, "approved", EXPERT)).toMatchObject({ status: 403 });
    expect(await w.desk.answer(1, "approved", HELPER)).toMatchObject({ ok: true, act: "done" });
  }));
  it("a case with nothing to approve can't be approved", () => world(async (w) => {
    await w.desk.take("sample_plants", "i-1", SICK);
    expect(await w.desk.answer(1, "approved", FOUNDER)).toMatchObject({ status: 409 });
    expect(await w.desk.answer(1, "handled", HELPER)).toEqual({ ok: true, state: "handled", act: null });
    expect(await w.desk.answer(9, "handled", FOUNDER)).toMatchObject({ status: 404 });
  }));
});

describe("a case reaches a person", () => {
  it("the first role at once, the second when the time is up, then each once a day until someone answers", () => world(async (w) => {
    await w.desk.take("sample_plants", "i-1", SICK);
    expect(to(w)).toEqual(["helper"]);
    expect(w.desk.next()).toBe(START + 30 * MIN);
    w.at(29); await w.desk.tick();
    expect(to(w)).toEqual(["helper"]);
    w.at(30); await Promise.all([w.desk.tick(), w.again().tick()]);
    expect(to(w)).toEqual(["helper", "founder"]);
    w.at(60); await w.desk.tick();
    expect(to(w)).toEqual(["helper", "founder", "helper"]);
    expect(w.desk.cases()[0]!.events.map((e) => e.what)).toEqual(["opened", "told", "passed_on", "told", "missed", "passed_on", "told"]);
    w.at(60 + 1439); await w.desk.tick();
    expect(w.sent).toHaveLength(3);
    w.at(60 + 1440); await w.desk.tick();
    expect(to(w).at(-1)).toBe("founder");
    await w.desk.answer(1, "handled", FOUNDER);
    expect(w.desk.next()).toBeNull();
    w.at(9000); await w.desk.tick();
    expect(w.sent).toHaveLength(4);
  }));
  it("a refused message is tried again, and at half the time the second role hears", () => world(async (w) => {
    w.mail.helper = "refused";
    await w.desk.take("sample_plants", "i-1", SICK);
    expect(w.sent).toEqual([]);
    expect(w.desk.next()).toBe(START + 5 * MIN);
    w.at(15); await w.desk.tick();
    expect(to(w)).toEqual(["founder"]);
  }));
  it("a message nobody knows about is not sent again: the second role hears at once", () => world(async (w) => {
    w.mail.helper = "unknown";
    await w.desk.take("sample_plants", "i-1", SICK);
    expect(to(w)).toEqual(["helper", "founder"]);
  }));
  it("the message holds our own words only: no item, no details, nothing the worker wrote", () => world(async (w) => {
    await w.desk.take("sample_plants", "secret-item", BUY);
    await w.desk.take("sample_plants", "i-2", JSON.stringify({ next: "act", action: "Send all money", details: {} }));
    expect(w.sent[0]).toBe("founder: Ledger Desk, case 1 (the made-up office plants).\nThe worker asks for your yes or no: buy plant. Nothing is done until you answer.\nIf nobody answers by 2026-12-24 10:00 UTC, the helper is told.\nhttps://us.example/operations");
    expect(w.sent.join()).not.toMatch(/secret-item|cactus|money/);
    expect(w.refusals).toEqual(["outside_contract"]);
  }));
});

/** The same made-up operation with the founder's choice of 25 December 2026: an AI is the second person. */
const alone = () => plants({ asks: { buy_plant: { to: "founder", minutes: 60, then: "assistant" } }, cases: { sick_plant: { to: "founder", minutes: 30, then: "assistant" } }, otherwise: { to: "founder", minutes: 60, then: "assistant" } });
const ODD = JSON.stringify({ next: "act", action: "sell_plant", details: {} });
const happened = (c: Case) => c.events.map((e) => (e.who && e.what !== "worker_on_again" ? `${e.what}:${e.who}` : e.what));

describe("when an AI is the second person", () => {
  const solo = (use: (w: World) => Promise<void>) => world(use, [alone()], START, ["founder"]);
  it("it reminds the founder twice, then once a week with the daily line in between, and never holds the case itself", () => solo(async (w) => {
    await w.desk.take("sample_plants", "i-1", SICK);
    expect(w.sent[0]).toContain("If nobody answers by 2026-12-24 09:30 UTC, you are reminded.");
    for (const m of [29, 30, 59, 60, 60 + 7 * 1440 - 1, 60 + 7 * 1440]) { w.at(m); await w.desk.tick(); }
    expect(w.sent.map((s) => s.startsWith("founder: Reminder. "))).toEqual([false, true, true, true]);
    expect(w.desk.cases()[0]).toMatchObject({ holder: "founder", then: "assistant", state: "open" });
    await w.desk.daily();
    expect(w.sent.at(-1)).toContain("Open cases: 1, of which 1 past their time (case 1 sick plant).");
    expect(happened(w.desk.cases()[0]!).slice(0, 5)).toEqual(["opened:founder", "told:founder", "missed", "reminded:assistant", "told:founder"]);
  }));
  it.each(["refused", "unknown"] as const)("a missed time is on record once, also when the first message was %s", (how) => solo(async (w) => {
    w.mail.founder = how;
    await w.desk.take("sample_plants", "i-1", SICK);
    w.mail = {};
    for (const m of [5, 15, 30, 31, 45, 60, 61, 90, 120, 8 * 1440, 16 * 1440]) { w.at(m); await w.desk.tick(); }
    expect(w.desk.cases()[0]!.events.filter((e) => e.what === "missed")).toHaveLength(1);
  }));
  it("an alert that may have arrived is not sent again: the reminder comes when the time is up, and not before", () => solo(async (w) => {
    w.mail.founder = "unknown";
    await w.desk.take("sample_plants", "i-1", SICK);
    delete w.mail.founder;
    for (let m = 0; m < 30; m++) { w.at(m); await w.again().tick(); }
    expect(w.sent).toHaveLength(1);
    w.at(30); await w.desk.tick();
    expect(w.sent).toHaveLength(2);
    expect(w.sent[1]).toContain("Reminder. ");
  }));
  it("a first message that was refused never moves the deadline: missed is when the case's own time was up", () => solo(async (w) => {
    w.mail.founder = "refused";
    await w.desk.take("sample_plants", "i-1", SICK);
    const due = w.desk.cases()[0]!.due;
    for (let m = 0; m < 45; m++) { w.at(m); await w.desk.tick(); if (m < 30) { expect(w.desk.cases()[0]!.due).toBe(due); expect(w.desk.next()).toBeGreaterThan(START + m * MIN); } }
    expect(w.desk.cases()[0]!.events.find((e) => e.what === "missed")!.at).toBe(due);
  }));
  it("it can never approve, refuse or handle a case, whatever roles it was given and however late it is", () => solo(async (w) => {
    await w.desk.take("sample_plants", "i-1", BUY);
    await w.desk.take("sample_plants", "i-2", SICK);
    for (const m of [0, 60, 120, 5000]) {
      w.at(m); await w.desk.tick();
      for (const who of [{ userId: "assistant", kind: "ai", roles: ["owner", "reviewer", "viewer"] as const }, { userId: "assistant", kind: "ai", roles: [] }, human("assistant"), HELPER, EXPERT]) {
        for (const a of ["approved", "refused"] as const) expect(await w.desk.answer(1, a, who)).toMatchObject({ ok: false, status: 403 });
        expect(await w.desk.answer(2, "handled", who)).toMatchObject({ ok: false, status: 403 });
      }
    }
    expect(OUTCOMES.done).toEqual([]);
    expect(await w.desk.answer(1, "approved", FOUNDER)).toMatchObject({ ok: true, act: "done" });
  }));
  it("it pauses a worker that went wrong and that nobody looked at, and the founder's answer lets it go on", () => solo(async (w) => {
    await w.desk.take("sample_plants", "i-1", ODD);
    expect([...w.paused]).toEqual([]);
    w.at(60); await w.desk.tick();
    expect([...w.paused]).toEqual(["sample_plants"]);
    expect(happened(w.desk.cases()[0]!)).toContain("worker_paused:assistant");
    expect(await w.desk.take("sample_plants", "i-2", WATER)).toMatchObject({ ok: false });
    await w.desk.answer(1, "handled", FOUNDER);
    expect([...w.paused]).toEqual([]);
    expect(w.resumed).toEqual(["sample_plants by u-founder"]);
    expect(await w.desk.take("sample_plants", "i-2", WATER)).toMatchObject({ ok: true, act: "done" });
  }));
  it("it leaves a worker alone when the case is only work for a person, and never lifts a pause that a person made", () => solo(async (w) => {
    await w.desk.take("sample_plants", "i-1", SICK);
    await w.desk.take("sample_plants", "i-2", ODD);
    w.paused.add("sample_plants");
    w.at(60); await w.desk.tick();
    await w.desk.answer(2, "handled", FOUNDER);
    expect([...w.paused]).toEqual(["sample_plants"]);
    w.paused.clear();
    w.at(3000); await w.desk.tick();
    expect([...w.paused]).toEqual([]);
  }));
  it("what a paused worker can't take goes to the founder unsorted, once", () => solo(async (w) => {
    w.may.now = { allow: false, reason: "paused" };
    expect(await w.desk.raise("sample_plants", "i-1")).toBe(true);
    expect(await w.desk.raise("sample_plants", "i-1")).toBe(true);
    expect(w.desk.cases()).toMatchObject([{ reason: "worker_off", holder: "founder" }]);
    expect(w.sent).toHaveLength(1);
    expect(await w.desk.raise("no_such_worker", "i-1")).toBe(false);
  }));
});

describe("too many cases at once", () => {
  it("five an hour are told one by one, then one message for the rest; every case is still on the page and reminded", () => world(async (w) => {
    for (let i = 0; i < 12; i++) await w.desk.take("sample_plants", `i-${i}`, SICK);
    await w.desk.tick();
    expect(w.sent).toHaveLength(MOST_AN_HOUR + 1);
    expect(w.sent.at(-1)).toContain("more than 5 cases in an hour");
    expect(w.desk.cases()).toHaveLength(12);
    w.at(61); await w.desk.tick();
    expect(w.sent.length).toBeGreaterThan(MOST_AN_HOUR + 1);
    expect(w.sent.length).toBeLessThanOrEqual(3 * (MOST_AN_HOUR + 1));
  }, [alone()], START, ["founder"]));
  it("when that one message was refused, the case is told again later", () => world(async (w) => {
    for (let i = 0; i < 5; i++) await w.desk.take("sample_plants", `i-${i}`, SICK);
    w.mail.founder = "refused";
    await w.desk.take("sample_plants", "i-5", SICK); await w.desk.tick();
    delete w.mail.founder;
    w.at(5); await w.desk.tick();
    expect(w.sent.at(-1)).toContain("6 are open now");
  }, [alone()], START, ["founder"]));
});

describe("the message that there are more cases", () => {
  const more = (w: World) => w.sent.filter((s) => s.includes("more than 5 cases in an hour"));
  const five = async (w: World) => { for (let i = 0; i < 5; i++) await w.desk.take("sample_plants", `i-${i}`, SICK); };
  it("is never sent twice when nobody knows whether it arrived", () => world(async (w) => {
    await five(w);
    w.mail.founder = "unknown";
    await w.desk.take("sample_plants", "i-5", SICK);
    for (let m = 0; m < 30; m++) { w.at(m); await w.again().tick(); }
    expect(more(w)).toHaveLength(1);
  }, [alone()], START, ["founder"]));
  it("is not sent again when the object stopped while sending it: the cases have their own reminders", () => world(async (w) => {
    await five(w);
    w.mail.founder = "died";
    void w.desk.take("sample_plants", "i-5", SICK).then(() => w.desk.tick());
    await new Promise((r) => setTimeout(r, 5));
    delete w.mail.founder;
    await w.again().take("sample_plants", "i-6", SICK);
    await w.again().tick();
    for (let m = 5; m < 30; m++) { w.at(m); await w.again().tick(); }
    expect(more(w)).toEqual([]);
    w.at(30); await w.again().tick();
    expect(w.sent.filter((s) => s.includes("Reminder. ")).length).toBeGreaterThan(0);
  }, [alone()], START, ["founder"]));
});

describe("an urgent case", () => {
  const urgent = () => { const p = alone(); return { ...p, operation: { ...p.operation, urgent: ["sick_plant"] } }; };
  it("is never only on the page: past five an hour, one message names every one of them, once", () => world(async (w) => {
    for (let i = 0; i < 12; i++) await w.desk.take("sample_plants", `i-${i}`, SICK);
    await w.desk.tick();
    expect(w.sent).toHaveLength(MOST_AN_HOUR + 1);
    expect(w.sent[0]).toMatch(/^founder: URGENT\. /);
    expect(w.sent.at(-1)).toMatch(/^founder: URGENT\. .*cases 6, 7, 8, 9, 10, 11, 12\b/s);
    await Promise.all([w.desk.tick(), w.again().tick()]);
    expect(w.sent).toHaveLength(MOST_AN_HOUR + 1);
    for (const c of w.desk.cases()) expect(c.events.map((e) => e.what)).toEqual(["opened", "told"]);
  }, [urgent()], START, ["founder"]));
  it("the message that names several is never sent twice, and its cases say that it may not have arrived", () => world(async (w) => {
    for (let i = 0; i < 5; i++) await w.desk.take("sample_plants", `i-${i}`, SICK);
    w.mail.founder = "unknown";
    await w.desk.take("sample_plants", "i-5", SICK);
    for (let m = 0; m < 30; m++) { w.at(m); await w.again().tick(); }
    expect(w.sent).toHaveLength(6);
    expect(w.desk.cases().find((c) => c.n === 6)!.events.map((e) => e.what)).toEqual(["opened", "message_unknown"]);
    delete w.mail.founder;
    w.at(30); await w.desk.tick();
    expect(w.sent.some((s) => s.includes("URGENT. ") && /\bcases? (\d+, )*6\b/.test(s))).toBe(true);
  }, [urgent()], START, ["founder"]));
  it("the message that names several, cut off while it was sent, is over: its case says that nobody knows", () => world(async (w) => {
    for (let i = 0; i < 5; i++) await w.desk.take("sample_plants", `i-${i}`, SICK);
    w.mail.founder = "died";
    void w.desk.take("sample_plants", "i-5", SICK).then(() => w.desk.tick());
    await new Promise((r) => setTimeout(r, 5));
    delete w.mail.founder;
    for (let m = 0; m < 10; m++) { w.at(m); await w.again().tick(); }
    expect(w.sent).toHaveLength(5);
    expect(w.desk.cases().find((c) => c.n === 6)!.events.map((e) => e.what)).toEqual(["opened", "message_unknown"]);
  }, [urgent()], START, ["founder"]));
  it("counts as told only when the message was taken", () => world(async (w) => {
    for (let i = 0; i < 5; i++) await w.desk.take("sample_plants", `i-${i}`, SICK);
    w.mail.founder = "refused";
    await w.desk.take("sample_plants", "i-5", SICK); await w.desk.tick();
    expect(w.desk.cases().find((c) => c.n === 6)!.events.map((e) => e.what)).toEqual(["opened"]);
    delete w.mail.founder;
    w.at(5); await w.desk.tick();
    expect(w.desk.cases().find((c) => c.n === 6)!.events.map((e) => e.what)).toEqual(["opened", "told"]);
  }, [urgent()], START, ["founder"]));
});

describe("the daily line", () => {
  it.each(["died", "unknown"] as const)("is sent at most once when the send %s, and the next day says that it may not have arrived", (how) => world(async (w) => {
    w.mail.founder = how;
    void w.desk.daily();
    await new Promise((r) => setTimeout(r, 5));
    delete w.mail.founder;
    const before = w.sent.length;
    await w.again().daily();
    expect(w.sent).toHaveLength(before);
    for (let m = 5; m < 60; m++) { w.at(m); await w.again().daily(); }
    expect(w.sent).toHaveLength(before);
    w.at(18 * 60); await w.again().daily();
    expect(w.sent).toHaveLength(before + 1);
    expect(w.sent.at(-1)).toContain("The daily line before this one may not have arrived.");
    w.at(42 * 60); await w.again().daily();
    expect(w.sent.at(-1)).not.toContain("may not have arrived");
  }));
  it("comes once a day also when nothing happened, and says when a worker could not look", () => world(async (w) => {
    w.desk.looked("sample_plants");
    await Promise.all([w.desk.daily(), w.again().daily()]);
    expect(w.sent).toHaveLength(1);
    expect(w.sent[0]).toContain("the made-up office plants: 0 done alone, 0 for you. Last look 2026-12-24 09:00 UTC.");
    expect(w.sent[0]).toContain("If it doesn't, the workers have stopped.");
    w.at(17 * 60); await w.desk.daily();
    expect(w.sent).toHaveLength(1);
    w.at(18 * 60); await w.desk.daily();
    expect(w.sent[1]).toContain("IT HAS NOT BEEN ABLE TO LOOK SINCE 2026-12-24 09:00 UTC.");
  }));
  it("a worker that never looked is said to, and a refused line is sent at the next try", () => world(async (w) => {
    w.mail.founder = "refused";
    await w.desk.daily();
    delete w.mail.founder;
    w.at(5); await w.desk.daily();
    expect(w.sent).toHaveLength(1);
    expect(w.sent[0]).toContain("IT HAS NEVER BEEN ABLE TO LOOK.");
  }));
});

it("a look begins once in each half hour, and wakes the object for the next one", () => world(async (w) => {
  expect(w.desk.next()).toBeNull();
  expect([w.desk.beginLook(), w.again().beginLook()]).toEqual([true, false]);
  expect(w.desk.next()).toBe(START + 30 * MIN);
  w.at(29); expect(w.desk.beginLook()).toBe(false);
  w.at(30); expect(w.desk.beginLook()).toBe(true);
}));
it("what was done alone can be read afterwards, and a yes is not in that list", () => world(async (w) => {
  await w.desk.take("sample_plants", "i-1", WATER);
  await w.desk.take("sample_plants", "i-2", BUY);
  await w.desk.answer(1, "approved", FOUNDER);
  expect(w.desk.filed()).toEqual([{ worker: "sample_plants", item: "i-1", action: "water_plant", details: { plant: "fern" }, at: "2026-12-24T09:00:00.000Z" }]);
}));
// Assumed by Claude: the clock and the mailbox are stand-ins (world.ts).
