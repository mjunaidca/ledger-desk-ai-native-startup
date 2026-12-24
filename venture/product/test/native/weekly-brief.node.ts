// Step 42: the founder's weekly brief on a throwaway Postgres, with made-up firms. The expected numbers are worked out
// by hand in the seed's comments. Week: Monday 2026-12-07 to Sunday 2026-12-13 (UTC).
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { setUpDatabase } from "../../src/db/dev-setup";
import { recordsOver, WORKER_ROLE_SQL, type RecordsConnection } from "../../src/db/records-connection";
import { briefStore, briefText, lastWeek, movedMost, NotDelivered, runBrief, type Numbers } from "../../src/brief/brief";
import { FUNNEL } from "../../src/brief/funnel";
import { runWeeklyBrief, toFounder } from "../../src/brief/run";
import { freshLedger } from "./harness.mjs";

const read = (p: string) => readFileSync(decodeURIComponent(new URL(`../../${p}`, import.meta.url).pathname), "utf8");
const WEEK = "2026-12-07";
let d: Awaited<ReturnType<typeof freshLedger>>;
let records: RecordsConnection;
let second: RecordsConnection;
const q = (t: string, p?: unknown[]): Promise<Array<Record<string, any>>> => d.ownerPool.query(t, p).then((r: { rows: Array<Record<string, any>> }) => r.rows);

beforeAll(async () => {
  d = await freshLedger();
  await setUpDatabase(q, read, {}, { worker: `t_bw_${process.pid}`, auth: `t_ba_${process.pid}` });
  const login = `t_bl_${process.pid}`;
  await q(`DROP ROLE IF EXISTS ${login}`);
  for (const s of WORKER_ROLE_SQL) await q(s.replaceAll("ledger_worker", login).replace("$PASSWORD", "'test-only-not-a-real-password'"));
  records = recordsOver(d.connectionStringFor(login));
  second = recordsOver(d.connectionStringFor(login));
  await q("INSERT INTO door_firms (firm_id, exception_limit, rehearsal) VALUES ('firm-maple', '500.00', false), ('firm-oak', '500.00', false), ('firm-pretend', '500.00', true)");
  for (const t of ["matters", "matter_transitions", "usage", "usage_outcomes", "usage_months_signed"]) await q(`ALTER TABLE ${t} DISABLE TRIGGER USER`);
  // [id, firm, client, started, [state, at]...]
  const months: Array<[string, string, string, string, ...Array<[string, string]>]> = [
    ["m1", "firm-maple", "zinnia-client", "2026-12-07T08:00Z", ["started", "2026-12-07T08:01Z"], ["waiting_approval", "2026-12-07T09:00Z"], ["finished", "2026-12-08T09:00Z"]], // on time
    ["m2", "firm-oak", "zinnia-client", "2026-12-08T08:00Z", ["started", "2026-12-08T08:01Z"], ["waiting_approval", "2026-12-08T14:00Z"]], // 6 hours: broken
    ["m3", "firm-oak", "other-client", "2026-12-09T08:00Z", ["started", "2026-12-09T08:01Z"], ["stopped", "2026-12-09T08:05Z"]], // never: broken, stopped now
    ["m4", "firm-maple", "other-client", "2026-12-01T08:00Z", ["outcome_unknown", "2026-12-01T09:00Z"]], // before the week: only unknown now
    ["m5", "firm-maple", "third-client", "2026-12-14T08:00Z", ["started", "2026-12-14T08:01Z"]], // after the week: only late now
    ["m6", "firm-pretend", "zinnia-client", "2026-12-08T08:00Z", ["stopped", "2026-12-08T08:05Z"]], // rehearsal
    ["m7", "firm-maple", "mock_sample", "2026-12-08T08:00Z", ["stopped", "2026-12-08T08:05Z"]], // our sample
  ];
  for (const [id, firm, client, started, ...moves] of months) {
    await q("INSERT INTO matters (matter_id, firm_id, client_id, month, workflow_id, state, started_at) VALUES ($1, $2, $3, '2026-11', $1, 'starting', $4)", [id, firm, client, started]);
    for (const [i, [to, at]] of moves.entries()) await q("INSERT INTO matter_transitions (matter_id, step, firm_id, from_state, to_state, at) VALUES ($1, $2, $3, 'x', $4, $5)", [id, i + 1, firm, to, at]);
  }
  // Signed in the week: maple's (1.20 + 0.30 = 1.50) and oak's (0.10): 0.80 on average, one over $1. The first counts as
  // signed at the week's first instant; pretend's and the sample's never count, and neither does one at the next Monday's.
  const signed: Array<[string, string, string, string, boolean, number[]]> = [
    ["firm-maple", "zinnia-client", "j1", "2026-12-07T00:00Z", false, [1.2, 0.3]], ["firm-oak", "zinnia-client", "j2", "2026-12-13T23:59Z", false, [0.1]],
    ["firm-maple", "third-client", "j3", "2026-12-14T00:00Z", false, [9]], ["firm-pretend", "zinnia-client", "j4", "2026-12-08T10:00Z", false, [9]], ["firm-maple", "mock_sample", "j5", "2026-12-08T10:00Z", true, [9]],
  ];
  for (const [firm, client, job, at, sample, costs] of signed) {
    await q("INSERT INTO usage_months_signed (firm_id, client_id, month, correlation_id, signed_at, open_items, self_confirmed, sample) VALUES ($1, $2, '2026-11', $3, $4, 0, false, $5)", [firm, client, job, at, sample]);
    for (const [i, cost] of costs.entries()) await q("INSERT INTO usage (firm_id, call_id, correlation_id, job_kind, client_id, model, provider, tokens_in, tokens_out, cache_read_tokens, cache_write_tokens, cost, currency, budget_month, counted, called_at) VALUES ($1, $2, $3, 'month_close', $4, 'm', 'p', 1, 1, 0, 0, $5, 'USD', '2026-12', true, $6)", [firm, `${job}-${i}`, job, client, cost, at]);
  }
  // Decided in the week: j1 accepted; j2 accepted and then, in a newer row, corrected in 1 of its 100. So 100 of 101 entries.
  for (const [firm, job, outcome, at, key] of [["firm-maple", "j1", "accepted", "2026-12-08T10:00Z", "a"], ["firm-oak", "j2", "accepted", "2026-12-09T10:00Z", "b"], ["firm-oak", "j2", "corrected", "2026-12-10T10:00Z", "c"], ["firm-pretend", "j4", "accepted", "2026-12-09T10:00Z", "d"]]) {
    await q("INSERT INTO usage_outcomes (firm_id, correlation_id, client_id, outcome, entries, corrected_entries, decided_at, rule, outcome_key) VALUES ($1, $2, 'zinnia-client', $3, $7, $4, $5, 'r', $6)", [firm, job, outcome, outcome === "corrected" ? 1 : 0, at, key, job === "j2" ? 100 : 1]);
  }
}, 60_000);
afterAll(async () => { await records?.close(); await second?.close(); await d?.close(); });

const WANT: Numbers = { firmsActivated: 2, monthsSigned: 2, monthsStarted: 3, onTime: 1, brokenPromise: 2, stoppedNow: 1, unknownNow: 1, lateNow: 1, aiUsdPerSignedMonth: "0.8000", monthsOverOneUsd: 1, entriesDecided: 101, entriesAccepted: 100, rehearsalFirmsLeftOut: 1 };

describe("the numbers", () => {
  it("match the ones worked out by hand, with rehearsals and samples in none of them", async () => {
    const b = await briefStore(records).make(WEEK);
    expect(b.numbers).toEqual(WANT);
    expect([b.week, b.before, b.notArrived]).toEqual([WEEK, null, []]);
  });
  it("are made once: two runs at the same moment, and a later change, give back the first", async () => {
    const [a, b] = await Promise.all([briefStore(records).make("2026-11-30"), briefStore(second).make("2026-11-30")]);
    expect(a).toEqual(b);
    await q("INSERT INTO matters (matter_id, firm_id, client_id, month, workflow_id, state, started_at) VALUES ('m8', 'firm-oak', 'late-row', '2026-10', 'm8', 'starting', '2026-12-02T08:00Z')");
    expect(await briefStore(records).make("2026-11-30")).toEqual(a);
    expect((await briefStore(records).make(WEEK)).before).toEqual(a!.numbers);
  });
  it("a month is late from its start, even if it moved a minute ago; one a person has had is late from its last move", async () => {
    const seen = async (week: string) => (await briefStore(records).make(week)).numbers.lateNow;
    const before = await seen("2026-08-03");
    await q("INSERT INTO matters (matter_id, firm_id, client_id, month, workflow_id, state, started_at) VALUES ('m9', 'firm-oak', 'moved', '2026-09', 'm9', 'starting', now() - interval '40 minutes'), ('m10', 'firm-oak', 'back', '2026-08', 'm10', 'starting', now() - interval '40 minutes')");
    await q("INSERT INTO matter_transitions (matter_id, step, firm_id, from_state, to_state, at) VALUES ('m9', 1, 'firm-oak', 'x', 'started', now() - interval '1 minute'), ('m10', 1, 'firm-oak', 'x', 'waiting_answer', now() - interval '39 minutes'), ('m10', 2, 'firm-oak', 'x', 'started', now() - interval '1 minute')");
    expect(await seen("2026-08-10")).toBe(before + 1);
  });
  it("refuses a week that isn't over, and a day that isn't a Monday", async () => {
    await expect(briefStore(records).make("2099-01-05")).rejects.toThrow("NOT_OVER");
    await expect(briefStore(records).make("2026-12-08")).rejects.toThrow("NOT_A_MONDAY");
  });
});

describe("the walls", () => {
  it("the product's own login still reads nothing across firms, and can't touch the kept briefs", async () => {
    for (const t of ["matters", "usage", "usage_months_signed", "usage_outcomes"]) expect(await records.noFirm((x) => x(`SELECT * FROM ${t}`)), t).toEqual([]);
    for (const t of ["weekly_briefs", "weekly_brief_sends"]) await expect(records.noFirm((x) => x(`SELECT * FROM ${t}`)), t).rejects.toThrow("permission denied");
    await expect(records.noFirm((x) => x("SET LOCAL ROLE brief_reader"))).rejects.toThrow("permission denied");
  });
  it("the brief's role can't read a month's number, a case record, an entry, a document or a person", async () => {
    const c = await d.ownerPool.connect();
    try {
      for (const s of ["SELECT month FROM matters", "SELECT body FROM case_records", "SELECT * FROM door_proposals", "SELECT * FROM door_members", 'SELECT * FROM "organization"', 'SELECT * FROM "user"', "UPDATE matters SET state = 'starting'"]) {
        await c.query("BEGIN");
        await c.query("SET LOCAL ROLE brief_reader");
        await expect(c.query(s), s).rejects.toThrow("permission denied");
        await c.query("ROLLBACK");
      }
    } finally { c.release(); }
  });
  it("what is kept and what is sent name no firm, client or job", async () => {
    const b = await briefStore(records).make(WEEK);
    expect(JSON.stringify(b) + briefText(b)).not.toMatch(/maple|oak|pretend|zinnia|client-|other-client|mock_sample|\bj\d|\bm\d/i);
  });
  it("a kept brief can't be changed or deleted, not even by the owner", async () => {
    await briefStore(records).make(WEEK);
    await expect(q("UPDATE weekly_briefs SET numbers = '{}'")).rejects.toThrow("IMMUTABLE");
    await expect(q("DELETE FROM weekly_briefs")).rejects.toThrow("IMMUTABLE");
  });
});

describe("sending", () => {
  // Each test has a week of its own. A run on a Wednesday is about the week before.
  it("goes once, though the schedule fires twice at the same moment and again the next day", async () => {
    const got: string[] = [];
    const send = async (t: string) => { got.push(t); };
    const at = new Date("2026-11-30T03:00:00Z");
    const runs = await Promise.all([runBrief(briefStore(records), send, at), runBrief(briefStore(second), send, at)]);
    expect(runs.filter((r) => r === "sent")).toHaveLength(1);
    expect(await runBrief(briefStore(records), send, new Date("2026-12-01T03:00:00Z"))).toBe("already_sent");
    expect(got).toHaveLength(1);
  });
  it("two runs that overlap for certain: the second waits for the first, keeps its brief and may not send", async () => {
    const [a, b] = [await d.ownerPool.connect(), await d.ownerPool.connect()];
    try {
      for (const c of [a, b]) { await c.query("BEGIN"); await c.query("SET LOCAL ROLE ledger_app"); }
      const first = (await a.query("SELECT weekly_brief('2026-11-02') AS r, weekly_brief_claim('2026-11-02', 'w') ->> 'may' AS may")).rows[0];
      // The first run's rows are written and not yet committed, so the second can't see them, only wait.
      const waiting = b.query("SELECT weekly_brief('2026-11-02') AS r");
      await new Promise((r) => setTimeout(r, 200));
      await a.query("COMMIT");
      expect((await waiting).rows[0].r).toEqual(first.r);
      expect(first.may).toBe("go");
      await b.query("COMMIT");
      // The same for the claim alone, on a refused week, where both would write try number 3.
      await records.noFirm((x) => x("SELECT weekly_brief_ended('2026-11-02', 1, 'failed')"));
      for (const c of [a, b]) { await c.query("BEGIN"); await c.query("SET LOCAL ROLE ledger_app"); }
      expect((await a.query("SELECT weekly_brief_claim('2026-11-02', 'w') ->> 'may' AS may")).rows[0].may).toBe("go");
      const other = b.query("SELECT weekly_brief_claim('2026-11-02', 'w') ->> 'may' AS may");
      await new Promise((r) => setTimeout(r, 200));
      await a.query("COMMIT");
      expect((await other).rows[0].may).toBe("unknown");
      await b.query("COMMIT");
    } finally { a.release(); b.release(); }
  });
  it("a refused message is tried again the next day, with the same numbers", async () => {
    const got: string[] = [];
    expect(await runBrief(briefStore(records), async (t) => { got.push(t); throw new NotDelivered("403"); }, new Date("2026-11-23T03:00:00Z"))).toBe("refused");
    // Between the tries the week before gets a brief, which would change the words if they were written again.
    await briefStore(records).make("2026-11-09");
    expect(await runBrief(briefStore(records), async (t) => { got.push(t); }, new Date("2026-11-24T03:00:00Z"))).toBe("sent");
    expect(got).toHaveLength(2);
    expect(got[1]).toBe(got[0]);
  });
  it("an old try's end, said again late, can't close a newer try", async () => {
    const s = briefStore(records), week = "2026-10-26";
    await s.make(week);
    expect(await s.claim(week, "first")).toEqual({ may: "go", try: 1, words: "first" });
    await s.ended(week, 1, "failed");
    expect(await s.claim(week, "second")).toEqual({ may: "go", try: 3, words: "first" });
    await s.ended(week, 1, "failed");
    expect(await s.claim(week, "third")).toEqual({ may: "unknown" });
    await s.ended(week, 3, "sent");
    expect(await s.claim(week, "fourth")).toEqual({ may: "sent" });
    await expect(s.ended(week, 9, "sent")).rejects.toThrow("NOT_SENDING");
  });
  it("a message whose fate nobody knows is not sent again", async () => {
    let sent = 0;
    const lost = async () => { sent += 1; throw new Error("timeout"); };
    expect(await runBrief(briefStore(records), lost, new Date("2026-11-16T03:00:00Z"))).toBe("unknown");
    expect(await runBrief(briefStore(records), lost, new Date("2026-11-17T03:00:00Z"))).toBe("unknown");
    expect(sent).toBe(1);
    // The next Monday's brief is about another week, and still says so.
    expect((await briefStore(records).make("2026-11-23")).notArrived).toContain("2026-11-09");
  });
});

describe("weeks that never got a brief", () => {
  it("are named, though they left no row", async () => {
    await briefStore(records).make("2026-06-01");
    // Nothing was made for 8 June.
    expect((await briefStore(records).make("2026-06-15")).notArrived).toEqual(["2026-06-01", "2026-06-08"]);
  });
});

describe("on Telegram", () => {
  const env = { RECORDS_DB: { connectionString: "not used" }, TELEGRAM_BOT_TOKEN: "test-token", BRIEF_TELEGRAM_CHAT: "42", BRIEF_FROM: "production" };
  const telegram = (status: number) => {
    const got: Array<{ url: string; chat_id: string; text: string }> = [];
    const f = (async (url: string, init: RequestInit) => {
      got.push({ url, ...(JSON.parse(String(init.body)) as { chat_id: string; text: string }) });
      return new Response(JSON.stringify(status === 200 ? { ok: true, result: {} } : { ok: false, description: "no" }), { status });
    }) as unknown as typeof fetch;
    return { got, f };
  };
  // The job closes what it opens; the shared connection stays open for the other tests.
  const open = () => ({ ...records, close: async () => undefined });
  it("sends the brief to the founder's chat, once in a week of daily runs", async () => {
    const { got, f } = telegram(200);
    const days = ["2026-10-19", "2026-10-20", "2026-10-21", "2026-10-22", "2026-10-23", "2026-10-24", "2026-10-25"];
    const said = [];
    for (const day of days) said.push(await runWeeklyBrief(env, new Date(`${day}T03:00:00Z`), f, open));
    expect(said).toEqual(["sent", ...Array<string>(6).fill("already_sent")]);
    expect(got).toHaveLength(1);
    expect(got[0]!.chat_id).toBe("42");
    expect(got[0]!.text).toContain("week of 2026-10-12 to 2026-10-18");
  });
  it("says it is a test copy anywhere but production", async () => {
    const { got, f } = telegram(200);
    expect(await runWeeklyBrief({ ...env, BRIEF_FROM: "staging" }, new Date("2026-08-31T03:00:00Z"), f, open)).toBe("sent");
    expect(await runWeeklyBrief({ ...env, BRIEF_FROM: undefined }, new Date("2026-09-07T03:00:00Z"), f, open)).toBe("sent");
    expect(await runWeeklyBrief(env, new Date("2026-09-14T03:00:00Z"), f, open)).toBe("sent");
    expect(got.map((g) => g.text.startsWith("TEST COPY. Every firm in it is made up."))).toEqual([true, true, false]);
  });
  it("is off when either setting is missing, and makes nothing", async () => {
    const { got, f } = telegram(200);
    const never = () => { throw new Error("the database was opened"); };
    expect(await runWeeklyBrief({ ...env, BRIEF_TELEGRAM_CHAT: undefined }, new Date("2026-10-12T03:00:00Z"), f, never)).toBe("off");
    expect(await runWeeklyBrief({ ...env, TELEGRAM_BOT_TOKEN: undefined }, new Date("2026-10-12T03:00:00Z"), f, never)).toBe("off");
    expect(got).toHaveLength(0);
  });
  it("takes Telegram's no as not delivered, and its own fault as nobody knows", async () => {
    await expect(toFounder("t", "42", telegram(403).f)("x")).rejects.toBeInstanceOf(NotDelivered);
    await expect(toFounder("t", "42", telegram(502).f)("x")).rejects.not.toBeInstanceOf(NotDelivered);
  });
  it("says that the brief could not be made when the database can't be read", async () => {
    const { got, f } = telegram(200);
    const broken = () => ({ ...open(), noFirm: () => Promise.reject(new Error("no connection")) });
    const kept = new Set<string>();
    const EVIDENCE = { put: async (key: string, _: unknown, how?: { onlyIf?: Headers }) => (how?.onlyIf?.get("if-none-match") === "*" && kept.has(key) ? null : (kept.add(key), {})) } as unknown as Pick<R2Bucket, "put">;
    const withPlace = { ...env, EVIDENCE };
    // Monday's run comes twice: one line.
    expect(await runWeeklyBrief(withPlace, new Date("2026-10-12T03:00:00Z"), f, broken)).toBe("not_made");
    expect(await runWeeklyBrief(withPlace, new Date("2026-10-12T03:00:00Z"), f, broken)).toBe("not_made");
    // With nowhere to claim the line, nothing is sent.
    expect(await runWeeklyBrief(env, new Date("2026-10-19T03:00:00Z"), f, broken)).toBe("not_made");
    // On a Tuesday, here in a week with no line yet, the brief has most likely gone, so nothing is said to the founder.
    expect(await runWeeklyBrief(withPlace, new Date("2026-10-20T03:00:00Z"), f, broken)).toBe("not_made");
    expect(got).toHaveLength(1);
    expect(got.map((g) => g.text).join()).toContain("this is a fault, not a quiet week");
  });
});

describe("the words", () => {
  const zero: Numbers = { firmsActivated: 0, monthsSigned: 0, monthsStarted: 0, onTime: 0, brokenPromise: 0, stoppedNow: 0, unknownNow: 0, lateNow: 0, aiUsdPerSignedMonth: null, monthsOverOneUsd: 0, entriesDecided: 0, entriesAccepted: 0, rehearsalFirmsLeftOut: 4 };
  const brief = (numbers: Numbers, before: Numbers | null = null, madeAt = "2026-12-28T03:00:00Z") => ({ week: "2026-12-21", madeAt, numbers, before, notArrived: [] });
  it("a week with nothing in it says so, and gives no cost or share", () => {
    const t = briefText(brief(zero, zero));
    expect(t).toContain("No month was started or signed this week, and no entry was decided");
    expect(t).toContain("AI cost per signed month: no month was signed");
    expect(t).toContain("Accepted without correction: no entry was decided");
    expect(t).toContain("Moved most: nothing moved");
    expect(t).toContain("Over a limit: nothing");
    expect(t).not.toMatch(/\$|NaN|null|undefined/);
  });
  it("names the number that moved most, and never calls a missing figure a move", () => {
    expect(movedMost({ ...zero, monthsSigned: 12, firmsActivated: 2 }, { ...zero, monthsSigned: 10, firmsActivated: 1 })).toBe("activated firms, from 1 to 2");
    expect(movedMost({ ...zero, aiUsdPerSignedMonth: "0.8000" }, zero)).toBe("nothing moved");
    expect(movedMost(zero, null)).toContain("no brief for the week before");
  });
  it("lists everything over a limit", () => {
    const t = briefText(brief(WANT));
    for (const s of ["1 with an entry that may or may not be in the books", "1 late now", "1 stopped", "2 not with a person within the promised 4 hours", "1 signed with over $1.00"]) expect(t).toContain(s);
    expect(t.length).toBeLessThan(4096);
  });
  it("says when the hand-counted funnel is old", () => {
    expect(briefText(brief(zero))).not.toContain("count it again");
    expect(briefText(brief(zero, null, "2027-01-18T03:00:00Z"))).toContain("25 days old: count it again");
  });
  it("the funnel is the one in venture/docs/funnel.md", () => {
    const rows = [...read("../docs/funnel.md").matchAll(/^\| (Reached with a first message|Replied|Call|Pilot|Paying) \| (\d+) \|/gm)].map((m) => Number(m[2]));
    const [, day, month, year] = /Step 41, (\d+) (\w+) (\d{4})/.exec(read("../docs/funnel.md"))!;
    expect(new Date(`${day} ${month} ${year} UTC`).toISOString().slice(0, 10)).toBe(FUNNEL.asOf);
    expect(rows).toEqual([FUNNEL.reached, FUNNEL.replied, FUNNEL.calls, FUNNEL.pilots, FUNNEL.paying]);
  });
  it("the week is the last one that ended, on any day of this one", () => {
    expect(["2026-12-28T03:00:00Z", "2027-01-03T23:59:00Z", "2027-01-04T00:00:00Z"].map((x) => lastWeek(new Date(x)))).toEqual(["2026-12-21", "2026-12-21", "2026-12-28"]);
  });
});
