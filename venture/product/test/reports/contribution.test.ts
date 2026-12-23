// Step 36: the monthly contribution statement, on made-up rows. Every expected number is worked out by hand in a comment.
// Written before reports/contribution.ts and seen failing first.
import { describe, expect, it } from "vitest";
import { entered, nano, reconcile, statement, statementText, usd, withoutIds, type Call, type StatementInput } from "../../reports/contribution";

const call = (o: Partial<Call> = {}): Call => ({
  firm: "f1", client: "c1", callId: "k1", correlationId: "j1", worker: "close", activity: "chat", provider: "anthropic", model: "claude-sonnet-5-5",
  tokensIn: 4000, tokensOut: 200, cacheRead: 0, cacheWrite: 0, cost: "0.010000", currency: "USD", leftOut: null, ...o,
});
const base = (o: Partial<StatementInput> = {}): StatementInput => ({
  month: "2026-12", scope: "simulated", currency: "USD",
  calls: [call()],
  jobs: [{ firm: "f1", client: "c1", correlationId: "j1", leftOut: null }],
  signed: [{ firm: "f1", client: "c1", month: "2026-11", leftOut: null }],
  price: { perSignedMonth: "25", basis: "planned" },
  direct: { runtime: "0.10", privacyFilter: "0.20", database: "0.30", support: "2.00", paymentFees: "1.00" },
  running: { plans: "5", learningNotInRows: "0" },
  firmReview: { workedMinutes: { "f1|c1": 30 }, hourly: "24" },
  ...o,
});

describe("money", () => {
  it("adds a million half-millionths to exactly fifty cents", () => {
    let t = 0n;
    for (let i = 0; i < 1_000_000; i++) t += nano("0.0000005");
    expect(t).toBe(500_000_000n);
    expect(usd(t)).toBe("0.50");
  });
  it("refuses more than nine decimals and words instead of rounding or guessing", () => {
    expect(() => nano("0.0000000001")).toThrow(/decimals/);
    expect(() => nano("about 3")).toThrow(/not an amount/);
  });
});

describe("the statement", () => {
  it("takes direct costs off for Contribution I, then running costs for Contribution II", () => {
    const s = statement(base());
    // Direct: 0.01 + 0.10 + 0.20 + 0.30 + 2.00 + 1.00 = 3.61. I = 25 - 3.61 = 21.39. II = 21.39 - 5 = 16.39.
    expect([usd(s.total.revenue), usd(s.total.contribution1!), usd(s.total.contribution2!)]).toEqual(["25.00", "21.39", "16.39"]);
  });

  it("shows the firm's checking time beside our margin and never inside it (the founder's pick b)", () => {
    const s = statement(base());
    // 30 minutes at $24 an hour = $12.00, the firm's cost. Without it our figures are the same.
    expect(usd(s.total.firmReview!)).toBe("12.00");
    expect(usd(statement(base({ firmReview: { workedMinutes: null, hourly: "24" } })).total.contribution1!)).toBe("21.39");
    // What one closed month costs the firm in all: 25 + 12.
    expect(usd(s.total.firmPaysInAll!)).toBe("37.00");
  });

  it("says not measured, and gives no contribution, when a cost is missing", () => {
    const s = statement(base({ direct: { ...base().direct, database: null } }));
    expect(s.total.contribution1).toBeNull();
    expect(s.total.contribution2).toBeNull();
    expect(s.missing).toEqual(["database"]);
    expect(statementText(s)).toMatch(/not measured/);
  });
  it("does not work out checking time it was not given", () => {
    const s = statement(base({ firmReview: { workedMinutes: null, hourly: "24" } }));
    expect(s.total.firmReview).toBeNull();
    expect(statementText(s)).toMatch(/firm's own checking time[^\n]*not measured/i);
  });
  it("counts checking time as unknown for the total when one file's minutes are missing", () => {
    const s = statement(base({ signed: [...base().signed, { firm: "f1", client: "c2", month: "2026-11", leftOut: null }] }));
    expect(s.total.firmReview).toBeNull();
  });

  it("counts a call recorded twice once, and says so", () => {
    const s = statement(base({ calls: [call(), call()] }));
    expect(s.duplicates).toBe(1);
    expect(usd(s.total.models)).toBe("0.01");
  });
  it("stops when the same call ID comes with a different cost", () => {
    expect(() => statement(base({ calls: [call(), call({ cost: "0.02" })] }))).toThrow(/two different/);
  });
  it("keeps the same call ID in two firms apart", () => {
    const s = statement(base({ calls: [call(), call({ firm: "f2" })] }));
    expect(s.duplicates).toBe(0);
    expect(usd(s.total.models)).toBe("0.02");
  });

  it("puts a learning run under running costs, never under doing the work", () => {
    const s = statement(base({ calls: [call(), call({ callId: "k2", activity: "evaluation", cost: "0.50" })] }));
    expect(usd(s.total.models)).toBe("0.01");
    // 21.39 - 5.00 - 0.50.
    expect(usd(s.total.contribution2!)).toBe("15.89");
  });

  it("shares a cost by jobs so the files add up to the total to the last billionth", () => {
    const jobs = ["c1", "c2", "c3"].map((c, i) => ({ firm: "f1", client: c, correlationId: `j${i}`, leftOut: null }));
    const s = statement(base({ jobs, calls: [], direct: { ...base().direct, runtime: "0.10" } }));
    // 0.10 / 3 does not divide: 0.033333334 + 0.033333333 + 0.033333333.
    expect(s.files.map((f) => f.runtime).sort()).toEqual([33333333n, 33333333n, 33333334n]);
    expect(s.files.reduce((t, f) => t + f.runtime!, 0n)).toBe(nano("0.10"));
    expect(s.files.reduce((t, f) => t + f.contribution2!, 0n)).toBe(s.total.contribution2);
    expect(s.workers.reduce((t, w) => t + w.contribution2!, 0n)).toBe(s.total.contribution2);
    expect(s.firms.reduce((t, w) => t + w.contribution2!, 0n)).toBe(s.total.contribution2);
  });

  it("gives the fee to the worker that closed the month and each call's cost to the worker that made it", () => {
    const s = statement(base({ calls: [call(), call({ callId: "k2", worker: "search", provider: "cloudflare", cost: "0.03" })] }));
    const w = Object.fromEntries(s.workers.map((x) => [x.label, x]));
    expect([usd(w.close!.revenue), usd(w.close!.models)]).toEqual(["25.00", "0.01"]);
    expect([usd(w.search!.revenue), usd(w.search!.models)]).toEqual(["0.00", "0.03"]);
  });
  it("charges nothing for a month nobody signed, and keeps its cost", () => {
    const s = statement(base({ signed: [] }));
    expect(usd(s.total.revenue)).toBe("0.00");
    expect(usd(s.total.models)).toBe("0.01");
  });
  it("refuses another currency", () => {
    expect(() => statement(base({ calls: [call({ currency: "EUR" })] }))).toThrow(/currency/i);
  });
});

describe("what may be shown", () => {
  it("prints no firm or client ID", () => {
    const text = statementText(statement(base({ calls: [call({ firm: "firm-secret", client: "client-secret" })], jobs: [{ firm: "firm-secret", client: "client-secret", correlationId: "j1", leftOut: null }] })));
    expect(text).not.toMatch(/secret/);
    expect(text).toMatch(/Firm 1/);
  });
  it("labels a simulated or rehearsal statement on its first line and in every heading", () => {
    for (const scope of ["simulated", "rehearsal"] as const) {
      const text = statementText(statement(base({ scope })));
      expect(text.split("\n")[0]).toMatch(/NOT A PILOT/);
      for (const h of text.split("\n").filter((l) => l.startsWith("## "))) expect(h).toMatch(/not a pilot/i);
    }
  });
  it("leaves rehearsal firms and sample clients out of a pilot statement, and says there is no pilot firm", () => {
    const s = statement(base({
      scope: "pilot",
      calls: [call({ leftOut: "rehearsal" })], jobs: [{ firm: "f1", client: "c1", correlationId: "j1", leftOut: "rehearsal" }],
      signed: [{ firm: "f1", client: "c1", month: "2026-11", leftOut: "rehearsal" }],
    }));
    expect(s.files).toEqual([]);
    expect(s.total.revenue).toBe(0n);
    expect(statementText(s)).toMatch(/0 pilot firms/);
  });
  it("says a planned price is money nobody has paid", () => {
    expect(statementText(statement(base()))).toMatch(/planned price, nobody has paid it/);
    expect(statementText(statement(base({ price: { basis: "billed", invoices: [] } })))).not.toMatch(/nobody has paid/);
  });
});

describe("against the bills", () => {
  it("compares every call with the bill, also the ones the statement leaves out", () => {
    const r = reconcile([call({ cost: "0.60" }), call({ callId: "k2", leftOut: "rehearsal", cost: "0.40" })], [{ provider: "anthropic", amount: "1.04" }], {});
    // Rows 1.00, bill 1.04: 0.04 / 1.04 = 3.8 percent of the bill.
    expect(r).toEqual([{ provider: "anthropic", rows: nano("1"), bill: nano("1.04"), difference: nano("0.04"), percent: "3.8", status: "agrees", why: null }]);
  });
  it("does not accept a difference over five percent without a reason", () => {
    const calls = [call({ cost: "0.90" })];
    expect(reconcile(calls, [{ provider: "anthropic", amount: "1" }], {})[0]!.status).toBe("NEEDS A REASON");
    expect(reconcile(calls, [{ provider: "anthropic", amount: "1" }], { anthropic: "eval runs use the same key" })[0]!.status).toBe("explained");
    // Exactly five percent is within it.
    expect(reconcile([call({ cost: "0.95" })], [{ provider: "anthropic", amount: "1" }], {})[0]!.status).toBe("agrees");
  });
  it("shows a provider with rows and no bill, and one with a bill and no rows", () => {
    const r = reconcile([call()], [{ provider: "neon", amount: "2" }], {});
    expect(r.map((x) => [x.provider, x.status])).toEqual([["anthropic", "NO BILL"], ["neon", "NEEDS A REASON"]]);
  });
  it("a zero bill against real rows needs a reason", () => {
    expect(reconcile([call()], [{ provider: "anthropic", amount: "0" }], {})[0]!.status).toBe("NEEDS A REASON");
  });
});

// Codex's review, 23 December 2026 (evidence/codex-review.md in the step 36 folder). Written with the fixes; scripts/break-contribution-guards.mjs takes each fix out and sees its test fail.
describe("what the second review found", () => {
  const two = [...base().signed, { firm: "f1", client: "c2", month: "2026-11", leftOut: null }];
  it("counts as billed only what was invoiced, not every signed month", () => {
    const s = statement(base({ signed: two, price: { basis: "billed", invoices: [{ firm: "f1", client: "c1", amount: "20" }] } }));
    expect(usd(s.total.revenue)).toBe("20.00");
  });
  it("leaves the rehearsals their part of the month's runtime", () => {
    const jobs = [...base().jobs, ...Array.from({ length: 9 }, (_, i) => ({ firm: "r1", client: "c1", correlationId: `r${i}`, leftOut: "rehearsal" as const }))];
    const s = statement(base({ scope: "pilot", jobs, direct: { ...base().direct, runtime: "100" } }));
    // One job of ten: $10 of $100.
    expect(usd(s.total.runtime!)).toBe("10.00");
  });
  it("gives a file signed this month its part, also when its job ran last month", () => {
    const s = statement(base({ signed: two, direct: { ...base().direct, support: "2.00" } }));
    expect(s.files.map((f) => usd(f.support!))).toEqual(["1.00", "1.00"]);
  });
  it("compares a bill with the costs entered by hand as well as the calls", () => {
    const e = entered(base({ direct: { ...base().direct, database: "30" } }));
    expect(reconcile([], [{ provider: "neon", amount: "30" }], {}, e).find((r) => r.provider === "neon")!.status).toBe("agrees");
    // Cloudflare: runtime 0.10 + filter 0.20 + plans 5.00.
    expect(usd(reconcile([], [], {}, e).find((r) => r.provider === "cloudflare")!.rows)).toBe("5.30");
  });
  it("shows no contribution, not zero, for a month with no client file", () => {
    const s = statement(base({ calls: [], jobs: [], signed: [] }));
    expect([s.total.contribution1, s.total.contribution2]).toEqual([null, null]);
    expect(statementText(s)).toMatch(/No client file in this month/);
    expect(statementText(s)).not.toMatch(/\$0\.00/);
  });
  it("counts the time spent checking a month that is still open", () => {
    const s = statement(base({ jobs: [...base().jobs, { firm: "f1", client: "c2", correlationId: "j2", leftOut: null }], firmReview: { workedMinutes: { "f1|c1": 30, "f1|c2": 90 }, hourly: "24" } }));
    // 30 minutes signed ($12) and 90 minutes still open ($36).
    expect(usd(s.total.firmReview!)).toBe("48.00");
  });
  it("takes IDs out of a reason somebody typed", () => {
    expect(withoutIds("firm-abc-1 had an extra run for firm-abc", [{ firm: "firm-abc", client: "firm-abc-1" }])).toBe("[ID removed] had an extra run for [ID removed]");
  });
});
