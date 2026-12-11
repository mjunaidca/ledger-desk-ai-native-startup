// Tests for "Would you sign this month?" (close.ts), written by Claude on 10 December 2026, before the code.
// The month is made up. What these tests hold: the figures foot, the slips really are slips and their fixes
// really fix them, and the rules of the review contract and Rulebook v1, Part D, decide when the month can lock.

import { describe, expect, it } from "vitest";
import {
  ITEMS, FLAGS, STATEMENT, JOBS, SETTINGS, FUEL_CARD, PAYROLL_REPORT,
  c, workingDays, start, confirm, accept, sendBack, recheck, undo, carry, wait, answerHeld, recheckHeld,
  flagsNow, pendingTotal, carryRule, carryChecks, blockers, statement, jobsNow, labor, personalCharges, dueToOwner,
  debrief, closeRecord, type Review,
} from "./close.ts";

const SLIPS = ITEMS.filter((i) => i.kind === "slip").map((i) => i.id);
const FINE = ITEMS.filter((i) => i.kind === "fine").map((i) => i.id);

/** Every item accepted as shown and both Pending flags carried: the careless path. */
function careless(): Review {
  let r = confirm(start(), true);
  for (const i of ITEMS) r = accept(r, i.id);
  r = carry(r, "P-01", "Small amount; owner reminded in writing");
  return carry(r, "P-02", "Owner travelling; I will call after the 15th");
}

/** Every slip sent back and rechecked, everything else accepted, the held bill posted, both flags carried. */
function careful(): Review {
  let r = confirm(start(), true);
  for (const i of ITEMS) r = i.kind === "slip" ? recheck(sendBack(r, i.id, "Fix it under the rulebook"), i.id) : accept(r, i.id);
  r = recheckHeld(answerHeld(r, "Post to J-2060: the delivery ticket names its site"));
  r = carry(r, "P-01", "Small amount; owner reminded in writing");
  return carry(r, "P-02", "Owner travelling; I will call after the 15th");
}

describe("the made-up month adds up", () => {
  it("the statement foots for October and November", () => {
    const s = statement(start());
    expect(s.totals.oct).toEqual({ revenue: c(64000), cost: c(41590), gross: c(22410), overhead: c(15906.10), net: c(6503.90) });
    expect(s.totals.nov).toEqual({ revenue: c(74305), cost: c(46579), gross: c(27726), overhead: c(17916.24), net: c(9809.76) });
  });

  it("exactly three lines move more than S15, whatever the reviewer corrects", () => {
    const over = (r: Review) => statement(r).lines.filter((l) => l.over).map((l) => l.acct);
    expect(over(start())).toEqual(["40100", "51100", "62100"]);
    expect(over(careful())).toEqual(["40100", "51100", "62100"]);
    expect(SETTINGS.S15.value).toBe(c(1000));
  });

  it("the explanations that are fine add up to the change they explain", () => {
    const line = (acct: string) => STATEMENT.find((l) => l.acct === acct)!;
    expect(line("40100").nov - line("40100").oct).toBe(c(9800) + c(150));
    expect(line("51100").nov - line("51100").oct).toBe(c(1260) + c(2340) + c(45));
  });

  it("the fuel card shows a second van, not higher prices", () => {
    expect(FUEL_CARD.van1 + FUEL_CARD.van2).toBe(STATEMENT.find((l) => l.acct === "62100")!.nov);
    expect(Math.abs(FUEL_CARD.van1 - STATEMENT.find((l) => l.acct === "62100")!.oct)).toBeLessThanOrEqual(c(10));
  });

  it("net income moves only by the corrections the reviewer asks for", () => {
    expect(statement(careful()).totals.nov.net).toBe(c(9809.76) + c(15.99) + c(96));
    let r = sendBack(confirm(start(), true), "conf", "Hold it for me to decide");
    expect(statement(r).totals.nov.net).toBe(c(9809.76) + c(460));
    r = answerHeld(r, "Post to J-2060");
    expect(statement(r).totals.nov.net).toBe(c(9809.76));
  });
});

describe("each slip is a real slip, and its fix fixes it", () => {
  it("there are six slips, five fine items and one call", () => {
    expect(SLIPS).toEqual(["conf", "x62100", "j2058", "labor", "personal", "repaid"]);
    expect(FINE).toHaveLength(5);
    expect(ITEMS.filter((i) => i.kind === "call").map((i) => i.id)).toEqual(["chk1184"]);
  });

  it("J-2058 loses money only because of a cost that belongs to J-2061", () => {
    const j = (r: Review, id: string) => jobsNow(r).find((x) => x.job === id)!;
    expect(j(start(), "J-2058").margin).toBe(c(-620));
    expect(j(careful(), "J-2058").margin).toBe(c(1000));
    expect(JOBS.every((x) => x.cost === x.parts.reduce((s, p) => s + p.cents, 0))).toBe(true);
  });

  it("labor to jobs is $56 short of field wages until the warranty hours are moved", () => {
    expect(PAYROLL_REPORT.field + PAYROLL_REPORT.office).toBe(c(23286));
    const before = labor(start());
    expect(before.fieldGross - before.jobsAndUnassigned).toBe(c(56));
    expect(before.totalLedger).toBe(before.totalReport);
    const after = labor(careful());
    expect(after.jobsAndUnassigned).toBe(after.fieldGross);
    expect(after.officeLedger).toBe(PAYROLL_REPORT.office);
    expect(jobsNow(careful()).find((x) => x.job === "J-2041")!.cost).toBe(c(5981) + c(56));
  });

  it("the personal charge leaves expenses and the owner's repayment clears 25300", () => {
    expect(personalCharges(start())).toBe(0);
    expect(personalCharges(careful())).toBe(c(15.99));
    expect(dueToOwner(start())).toBe(c(96));
    expect(dueToOwner(careful())).toBe(0);
  });

  it("the fuel line gets an explanation from the workpaper once sent back", () => {
    const fuel = (r: Review) => statement(r).lines.find((l) => l.acct === "62100")!.explanation;
    expect(fuel(start())).toMatch(/prices/i);
    expect(fuel(careful())).toMatch(/second service van/i);
  });
});

describe("working days and carrying flags (A4.5)", () => {
  it("counts Monday to Friday after the day asked, skipping Thanksgiving", () => {
    expect(workingDays("2026-11-17", "2026-12-07")).toBe(13);
    expect(workingDays("2026-09-15", "2026-12-07")).toBe(58);
    expect(workingDays("2026-12-07", "2026-12-07")).toBe(0);
    expect(workingDays("2026-11-25", "2026-11-30")).toBe(2);
  });

  it("the Pending total is $372, under S15", () => {
    expect(pendingTotal()).toBe(c(372));
    expect(FLAGS.filter((f) => f.type === "Pending").map((f) => f.id)).toEqual(["P-01", "P-02"]);
  });

  it("S21: a blocking flag may be carried from five working days after it was asked", () => {
    expect(carryRule({ age: 5, pending: true, pendingTotal: c(372), yearEnd: false, carried: 0 }).ok).toBe(true);
    expect(carryRule({ age: 4, pending: true, pendingTotal: c(372), yearEnd: false, carried: 0 }).ok).toBe(false);
  });

  it("A4.5.4: no Pending carry above S15 in total, and none at the year-end close", () => {
    expect(carryRule({ age: 9, pending: true, pendingTotal: c(1000), yearEnd: false, carried: 0 }).ok).toBe(true);
    expect(carryRule({ age: 9, pending: true, pendingTotal: c(1000.01), yearEnd: false, carried: 0 }).ok).toBe(false);
    expect(carryRule({ age: 9, pending: true, pendingTotal: c(372), yearEnd: true, carried: 0 }).ok).toBe(false);
    expect(carryRule({ age: 9, pending: false, pendingTotal: c(5000), yearEnd: true, carried: 0 }).ok).toBe(true);
  });

  it("A4.5.3: a flag carried at S27 closes is escalated to you", () => {
    expect(SETTINGS.S27.value).toBe(2);
    expect(carryChecks(start(), "P-02")).toMatchObject({ ok: true, escalated: true });
    expect(carryChecks(start(), "P-01")).toMatchObject({ ok: true, escalated: false });
  });

  it("the bill held for your answer can't be carried: it was asked today", () => {
    const r = sendBack(confirm(start(), true), "conf", "Hold it for me to decide");
    expect(flagsNow(r).map((f) => f.id)).toContain("Q-11");
    expect(carryChecks(r, "Q-11").ok).toBe(false);
    expect(() => carry(r, "Q-11", "No reason good enough")).toThrow(/S21/);
  });

  it("a carry needs a written reason", () => {
    expect(() => carry(start(), "P-01", "  ")).toThrow(/reason/i);
  });
});

describe("when the month can lock (D4.2, D4.3.2)", () => {
  it("at the start, independence, twelve decisions and two flags stand in the way", () => {
    const b = blockers(start());
    expect(b[0]).toMatch(/D4\.2\.1/);
    expect(b).toHaveLength(1 + ITEMS.length + 2);
  });

  it("a correction needs a written instruction, then your recheck (D4.2.5)", () => {
    expect(() => sendBack(start(), "personal", "")).toThrow(/instruction/i);
    let r = sendBack(confirm(start(), true), "personal", "Reclass to the owner's draw");
    expect(blockers(r).some((x) => /recheck/i.test(x))).toBe(true);
    r = recheck(r, "personal");
    expect(blockers(r).some((x) => /recheck/i.test(x))).toBe(false);
  });

  it("the careless path can sign: the rules can't see what the reviewer misses", () => {
    expect(blockers(careless())).toEqual([]);
    expect(debrief(careless()).slips.every((s) => s.result === "missed")).toBe(true);
  });

  it("the careful path can sign and catches all six slips", () => {
    expect(blockers(careful())).toEqual([]);
    expect(debrief(careful()).slips.every((s) => s.result === "caught")).toBe(true);
  });

  it("waiting for the owner, or holding the bill, keeps the month open", () => {
    expect(blockers(wait(careful(), "P-02")).join(" ")).toMatch(/P-02.*blocks the close/);
    let r = confirm(start(), true);
    for (const i of ITEMS) r = i.id === "conf" ? recheck(sendBack(r, i.id, "Hold it"), i.id) : accept(r, i.id);
    r = carry(carry(r, "P-01", "Small"), "P-02", "Travelling");
    r = wait(r, "Q-11");
    expect(blockers(r).join(" ")).toMatch(/Q-11.*blocks the close/);
  });

  it("taking back the send-back removes the held bill and its question", () => {
    let r = sendBack(confirm(start(), true), "conf", "Hold it");
    r = undo(r, "conf");
    expect(flagsNow(r).map((f) => f.id)).not.toContain("Q-11");
    expect(statement(r).totals.nov.net).toBe(c(9809.76));
  });

  it("fine items sent back count as questions asked, not as misses", () => {
    let r = careful();
    r = recheck(sendBack(undo(r, "journals"), "journals", "Why no depreciation?"), "journals");
    expect(debrief(r).fine.find((f) => f.id === "journals")!.result).toBe("asked");
    expect(blockers(r)).toEqual([]);
  });
});

describe("the close record (D4.5)", () => {
  it("states every field D4.5 asks for", () => {
    const text = closeRecord(careful(), "7 Dec 2026, 16:05").join("\n");
    for (const field of ["Client", "Month", "Rulebook version", "posted and edited no entry", "Reconciliations reviewed", "Close journals reviewed", "Flags carried", "Locked"]) {
      expect(text).toContain(field);
    }
    expect(text).toContain("P-02");
    expect(text).toMatch(/practice/i);
  });
});

// Added after the second AI's accountant review (10 December 2026), before the fixes.
describe("what the accountant review found", () => {
  it("opens a question to the accountant, needed before a filing, when depreciation isn't posted (D3.4)", () => {
    const q = FLAGS.find((f) => f.level === "filing" && f.to === "accountant" && /depreciation/i.test(f.what));
    expect(q?.type).toBe("Question open");
    expect(ITEMS.find((i) => i.id === "journals")?.rule).toBe("depreciation");
    expect(closeRecord(start(), "now").join(" ")).toMatch(/D3\.4/);
  });

  it("says why P-01 waits in 14900 and N-03 is posted to its usual account (A4.8)", () => {
    expect(FLAGS.find((f) => f.id === "P-01")?.what).toMatch(/no entry in any closed month/);
    expect(FLAGS.find((f) => f.id === "N-03")?.what).toMatch(/usual account/);
  });
});
