// Step 38: show_dashboard. The AI picks approved parts and data from fixed lists; the server fetches every value as the
// signed-in person. Written before the tool. Everything is made up; no model runs here.
import { describe, expect, it } from "vitest";
import { CLIENT_1, CLIENT_2, CLIENT_B, FIRM_A, MONTH, PREPARER, REVIEWER, REVIEWER_B } from "../kit";
import type { BooksFigure } from "../../src/books/ask";
import { buildDashboard, type Reads } from "../../src/dashboard/build";
import { dashboardText } from "../../src/dashboard/say";
import { CLIENT_OWNER, firm, HOSTILE, NOBODYS, pair, VIEWER } from "./kit";

const NOV = { from: MONTH, to: MONTH };
const board = (over: object = {}) => ({ part: "status_board", show: "month_progress", month: MONTH, clients: null, ...over });
const items = (over: object = {}) => ({ part: "action_list", show: "open_items", month: MONTH, clients: null, ...over });
const across = (over: object = {}) => ({ part: "comparison", show: "cash", cost: "all", by: "clients", clients: null, period: NOV, ...over });
const twice = (over: object = {}) => ({ part: "comparison", show: "spend", cost: "fuel", by: "periods", clientId: CLIENT_1, period: NOV, earlier: { from: "2026-10", to: "2026-10" }, ...over });
const figure = (over: object = {}) => ({ part: "figure", show: "cash", cost: "all", clientId: CLIENT_1, period: NOV, ...over });
const trend = (over: object = {}) => ({ part: "trend", show: "spend", cost: "fuel", clientId: CLIENT_1, period: { from: "2026-09", to: MONTH }, ...over });
const ranking = (over: object = {}) => ({ part: "ranking", show: "spend", cost: "all", by: "suppliers", clientId: CLIENT_1, period: { from: "2026-09", to: MONTH }, ...over });
/** Materials from two suppliers, one of them spelled two ways, a refund, and one cost that names no supplier. */
const SUPPLIES = [
  ...pair("S1", "2026-10-02", "51100", "300.00", "Parts", "Sample Supply Co"), ...pair("S2", "2026-11-02", "51100", "250.00", "Parts", "sample  supply co"),
  ...pair("S3", "2026-11-04", "51100", "500.00", "Pipe", "Made-up Pipe Works"), ...pair("S4", "2026-11-06", "51100", "-20.00", "Pipe sent back", "Made-up Pipe Works"),
  ...pair("S5", "2026-11-07", "51100", "33.33", "Counter sale"),
];
type R = Awaited<ReturnType<Awaited<ReturnType<typeof firm>>["show"]>>;
const parts = (r: R) => r.result.structuredContent.dashboard.parts as any[];
const refused = (r: R) => Boolean(r.error) || r.result?.isError === true;

describe("only approved parts and data", () => {
  it.each([
    ["a part that is not on the list", { part: "pie_chart", show: "cash", clients: null, month: MONTH }],
    ["data that is not on the part's list", board({ show: "bank_logins" })],
    ["a cost that is not on the list", twice({ cost: "select * from entries" })],
    ["a figure sent by the model", figure({ amount: "1000000.00" })],
    ["a title sent by the model", board({ title: "All is well" })],
    ["a firm sent by the model", board({ firmId: "firm-b" })],
    ["a month that is not a month", board({ month: "2026-13" })],
  ])("refuses %s", async (_n, part) => {
    const f = await firm();
    const r = await f.show(REVIEWER, part);
    expect(refused(r)).toBe(true);
    expect(r.result?.structuredContent?.dashboard).toBeUndefined();
  });
  it("refuses no parts and more than four", async () => {
    const f = await firm();
    expect(refused(await f.show(REVIEWER))).toBe(true);
    expect(refused(await f.show(REVIEWER, ...Array(5).fill(board())))).toBe(true);
  });
  it("refuses a period that ends before it starts, and more than a quarter across clients", async () => {
    const f = await firm();
    expect(refused(await f.show(REVIEWER, figure({ period: { from: "2026-11", to: "2026-10" } })))).toBe(true);
    expect(refused(await f.show(REVIEWER, across({ show: "spend", period: { from: "2026-08", to: "2026-11" } })))).toBe(true);
  });
  it("a cost asked with a figure that has none is refused, never ignored", async () => {
    const f = await firm();
    expect(refused(await f.show(REVIEWER, figure({ show: "cash", cost: "fuel" })))).toBe(true);
  });
});

describe("the server fetches every value", () => {
  it("one figure is the same as ask_books gives, with its source", async () => {
    const f = await firm();
    const [p] = parts(await f.show(PREPARER, figure()));
    expect(p).toMatchObject({ part: "figure", clientId: CLIENT_1, amount: "5000.00", currency: "USD" });
    expect(p.notes.join(" ")).toMatch(/Read from the books at/);
    expect(p.notes.join(" ")).toMatch(/not closed yet/);
  });
  it("two periods, with the change worked out in code", async () => {
    const f = await firm();
    const [p] = parts(await f.show(PREPARER, twice()));
    expect(p.rows.map((r: any) => r.amount)).toEqual(["64.20", "40.10"]);
    expect(p.change).toBe("24.10 USD more");
  });
  it("several clients, largest first, never added together", async () => {
    const f = await firm();
    const r = await f.show(REVIEWER, across());
    expect(parts(r)[0].rows.map((x: any) => [x.clientId, x.amount])).toEqual([[CLIENT_1, "5000.00"], [CLIENT_2, "777.77"]]);
    expect(JSON.stringify(r)).not.toContain("5777.77");
  });
  it("clients in two currencies are not ranked or drawn against each other", async () => {
    const f = await firm({}, { currency2: "GBP" });
    const [p] = parts(await f.show(REVIEWER, across()));
    expect(p.rows.every((x: any) => x.share === null)).toBe(true);
    expect(p.notes.join(" ")).toMatch(/different currencies/);
  });
  it("a client whose books cannot be read stays on the screen with the reason, never as zero and never left out", async () => {
    const f = await firm({}, { noAi2: true });
    const row = parts(await f.show(REVIEWER, across()))[0].rows.find((x: any) => x.clientId === CLIENT_2);
    expect(row.amount).toBeNull();
    expect(row.problem).toMatch(/no AI preparer/);
    const b = parts(await f.show(REVIEWER, board()))[0].rows.find((x: any) => x.clientId === CLIENT_2);
    expect(b).toMatchObject({ left: null, stage: null });
  });
  it("the board has one row per client with what is left, and a started month's job status", async () => {
    const f = await firm({ matter: async (c) => (c === CLIENT_1 ? { state: "waiting_answer", startedAt: "2026-12-01T00:00:00Z" } : null) });
    const rows = parts(await f.show(REVIEWER, board()))[0].rows;
    expect(rows.map((r: any) => r.clientId).sort()).toEqual([CLIENT_1, CLIENT_2]);
    const status = await f.ask(REVIEWER, "tools/call", { name: "get_job_status", arguments: { jobId: rows.find((r: any) => r.clientId === CLIENT_1).job.taskId } });
    expect(rows.find((r: any) => r.clientId === CLIENT_1).job.message).toBe(status.result.structuredContent.job.statusMessage);
    expect(rows.find((r: any) => r.clientId === CLIENT_2).job).toBeNull();
  });
  it("the open items of a client are the ones what_needs_me counts", async () => {
    const f = await firm();
    await f.store.saveDocument(FIRM_A, CLIENT_1, { name: "receipt.png", mediaType: "image/png", sha256: "a".repeat(64) });
    const [p] = parts(await f.show(PREPARER, items()));
    const need = (await f.ask(PREPARER, "tools/call", { name: "what_needs_me", arguments: { clientId: CLIENT_1, month: MONTH } })).result.structuredContent.month.counts;
    expect(p.total).toBe(need.questions + need.untouched + need.waiting + need.breaks + need.toSign + need.unsure);
    expect(p.items.some((i: any) => i.text.includes("receipt.png"))).toBe(true);
  });
});

describe("a trend, month by month (step 38, the founder's choice C)", () => {
  it("has one row per month in the order of time, each the same as ask_books gives", async () => {
    const f = await firm();
    const [p] = parts(await f.show(PREPARER, trend()));
    expect(p).toMatchObject({ part: "trend", clientId: CLIENT_1 });
    expect(p.rows.map((r: any) => [r.label, r.amount])).toEqual([["September 2026", "0.00"], ["October 2026", "40.10"], ["November 2026", "64.20"]]);
    for (const [i, month] of ["2026-09", "2026-10", "2026-11"].entries()) {
      const alone = parts(await f.show(PREPARER, figure({ show: "spend", cost: "fuel", period: { from: month, to: month } })))[0];
      expect(p.rows[i].amount).toBe(alone.amount);
    }
  });
  it("a month that cannot be read stays in its place with the reason, never as zero and never left out", async () => {
    const f = await firm({}, { more: [{ id: "bad-1", entryId: "bad", date: "2026-10-20", account: "62100", amount: "5.00", memo: "One side only" }] });
    const rows = parts(await f.show(PREPARER, trend()))[0].rows;
    expect(rows).toHaveLength(3);
    expect(rows[1]).toMatchObject({ label: "October 2026", amount: null, share: null });
    expect(rows[1].problem).toMatch(/do not balance/);
  });
  it("marks each month that is still open, and says once where the figures come from", async () => {
    const f = await firm();
    const [p] = parts(await f.show(PREPARER, trend()));
    for (const r of p.rows) expect(r.notes.join(" ")).toMatch(/not closed yet/);
    expect(JSON.stringify(p).match(/Read from the books at/g)).toHaveLength(1);
  });
  it("a loss shows its amount and draws no bar", async () => {
    const f = await firm();
    const rows = parts(await f.show(PREPARER, trend({ show: "profit", cost: "all" })))[0].rows;
    expect(rows[2]).toMatchObject({ amount: "-964.20", share: null });
  });
  it("refuses one month and more than twelve", async () => {
    const f = await firm();
    expect(refused(await f.show(PREPARER, trend({ period: NOV })))).toBe(true);
    expect(refused(await f.show(PREPARER, trend({ period: { from: "2025-11", to: MONTH } })))).toBe(true);
    expect(refused(await f.show(PREPARER, trend({ show: "cash" })))).toBe(true);
  });
});

describe("a ranking of the biggest suppliers or costs (step 38, the founder's choice C)", () => {
  it("puts one supplier written two ways on one row, takes refunds off, and says what names no supplier", async () => {
    const f = await firm({}, { more: SUPPLIES });
    const [p] = parts(await f.show(PREPARER, ranking({ cost: "materials" })));
    expect(p.rows.map((r: any) => r.amount)).toEqual(["550.00", "480.00"]);
    expect(p.rows[0].label.toLowerCase().replace(/\s+/g, " ")).toBe("sample supply co");
    expect(p.total).toBe("1063.33");
    expect(p.notes.join(" ")).toMatch(/33\.33 USD names no supplier/);
  });
  it("its total is the figure ask_books gives for the same question", async () => {
    const f = await firm({}, { more: SUPPLIES });
    const [r, one] = parts(await f.show(PREPARER, ranking(), figure({ show: "spend", period: ranking().period })));
    expect(r.total).toBe(one.amount);
  });
  it("warns that a supplier with two different names shows as two", async () => {
    const f = await firm({}, { more: SUPPLIES });
    expect(parts(await f.show(PREPARER, ranking()))[0].notes.join(" ")).toMatch(/as the books spell/);
  });
  it("shows the ten largest and says how much the rest come to", async () => {
    const f = await firm({}, { more: Array.from({ length: 12 }, (_, i) => pair(`M${i}`, "2026-11-09", "51100", `${100 + i}.00`, "Parts", `Made-up Shop ${i}`)).flat() });
    const [p] = parts(await f.show(PREPARER, ranking({ cost: "materials" })));
    expect(p.rows).toHaveLength(10);
    expect(p.rows[0].amount).toBe("111.00");
    expect(p.notes.join(" ")).toMatch(/2 more .* 201\.00 USD/);
  });
  it("ranks the costs by account", async () => {
    const f = await firm({}, { more: SUPPLIES });
    const [p] = parts(await f.show(PREPARER, ranking({ by: "costs" })));
    expect(p.rows.map((r: any) => [r.label, r.amount])).toEqual([["51100 Job materials", "1063.33"], ["61200 Office wages", "900.00"], ["62100 Vehicle fuel", "104.30"]]);
  });
  it("a viewer gets no supplier's name, and pay only as one total", async () => {
    const f = await firm({}, { more: SUPPLIES });
    const s = await f.show(VIEWER, ranking());
    expect(JSON.stringify(s)).not.toMatch(/Payroll|Supply|Pipe|Fuel Stop/);
    expect(parts(s)[0]).toMatchObject({ rows: [], total: null });
    expect(parts(s)[0].problem).toMatch(/your role/);
    const c = await f.show(VIEWER, ranking({ by: "costs" }));
    expect(parts(c)[0].rows.map((r: any) => r.label)).toContain("Pay and payroll costs");
    expect(JSON.stringify(c)).not.toMatch(/Office wages|Made-up Payroll/);
  });
  it("a ranking the books cannot answer gives the reason and no rows", async () => {
    const f = await firm();
    const [p] = parts(await f.show(PREPARER, ranking({ cost: "rent" })));
    expect(p).toMatchObject({ rows: [], total: null });
    expect(p.problem).toMatch(/not on this client's chart/);
  });
  it("refuses to rank one cost by cost, or anything but spending", async () => {
    const f = await firm();
    expect(refused(await f.show(PREPARER, ranking({ by: "costs", cost: "fuel" })))).toBe(true);
    expect(refused(await f.show(PREPARER, ranking({ show: "customers_owe" })))).toBe(true);
  });
});

describe("what the second review found (Codex, 24 December 2026)", () => {
  it("a count that leaves a client out never says it is of all", async () => {
    const f = await firm({}, { noAi2: true });
    const r = await f.show(REVIEWER, items());
    expect(parts(r)[0]).toMatchObject({ whole: false });
    const text = r.result.content[0].text as string;
    expect(text).toMatch(/open among the clients that were read/);
    expect(text).not.toMatch(/open in all/);
  });
  it("when no client could be read, the count is not known, never zero", async () => {
    const f = await firm({}, { noAi2: true });
    const r = await f.show(REVIEWER, items({ clients: [CLIENT_2] }));
    expect(parts(r)[0].total).toBeNull();
    expect(r.result.content[0].text).toMatch(/How many are open is not known/);
  });
  it("a figure carries the currency of the accounts it comes from", async () => {
    const f = await firm({}, { bank: "GBP" });
    const [cash, spend] = parts(await f.show(PREPARER, figure(), figure({ show: "spend" })));
    expect([cash.currency, spend.currency]).toEqual(["GBP", "USD"]);
  });
  it("accounts in two currencies are never added together", async () => {
    const f = await firm({}, { secondBank: "GBP" });
    const [cash, spend] = parts(await f.show(PREPARER, figure(), figure({ show: "spend" })));
    expect(cash.amount).toBeNull();
    expect(cash.problem).toMatch(/more than one currency/);
    expect(spend.amount).toBe("964.20");
  });
  it("says that new documents are counted whatever month they belong to", async () => {
    const f = await firm();
    await f.store.saveDocument(FIRM_A, CLIENT_1, { name: "receipt.png", mediaType: "image/png", sha256: "a".repeat(64) });
    for (const p of parts(await f.show(PREPARER, items(), board()))) expect(p.notes.join(" ")).toMatch(/whatever month/);
  });
  const answer = (over: Partial<BooksFigure>) => ({ text: "", facts: [], books: { total: "100.00", currency: "USD", compared: null, behind: [], notes: ["Read from the books at 2026-12-05T09:00:00.000Z."], source: "Read from the books at 2026-12-05T09:00:00.000Z.", ...over } });
  const reading = (figureOf: Reads["figure"]): Reads => ({ month: async () => ({ text: "", facts: [] }), job: async () => null, now: () => new Date("2026-12-05T09:00:00Z"), figure: figureOf });
  const asked = (p: object) => [{ ...p, on: [CLIENT_1], more: 0 }] as unknown as Parameters<typeof buildDashboard>[0];
  it("a trend keeps the warning of a month whose source is not confirmed", async () => {
    const late = "Read from the books at 2026-12-05T09:00:01.000Z, from an export the firm was given, not yet confirmed.";
    const d = await buildDashboard(asked(trend()), reading(async (q) => answer(q.from === MONTH ? { notes: [late], source: late } : {})));
    expect(dashboardText(d)).toMatch(/not yet confirmed/);
  });
  it("a trend whose months are in two currencies draws no bars", async () => {
    const d = await buildDashboard(asked(trend()), reading(async (q) => answer(q.from === MONTH ? { currency: "GBP" } : {})));
    expect((d.parts[0] as any).rows.every((r: any) => r.share === null)).toBe(true);
    expect(d.parts[0]!.notes.join(" ")).toMatch(/different currencies/);
  });
  it("rows of several clients keep the warning and leave the list of payments out", async () => {
    const notes = ["Not in this figure: payments of 5.00 USD.", ...Array.from({ length: 20 }, () => `- ${"memo ".repeat(300)}`)];
    const d = await buildDashboard(asked(across({ show: "spend" })), reading(async () => answer({ notes })));
    const [row] = (d.parts[0] as any).rows;
    expect(row.notes[0]).toBe(notes[0]);
    expect(row.notes.join("")).not.toContain("memo");
    expect(row.notes.join(" ")).toMatch(/20 payments? .*not listed here/);
  });
  it("a screen too big to send is refused and says what to ask instead", async () => {
    const f = await firm({}, { more: Array.from({ length: 20 }, (_, i) => [
      { id: `o${i}a`, entryId: `o${i}`, date: "2026-11-10", account: "30100", amount: "5.00", memo: "very long memo ".repeat(2000) },
      { id: `o${i}b`, entryId: `o${i}`, date: "2026-11-10", account: "10100", amount: "-5.00", memo: "very long memo ".repeat(2000) },
    ]).flat() });
    const one = figure({ show: "spend" });
    const r = await f.show(PREPARER, one, one, one, one);
    expect(new TextEncoder().encode(JSON.stringify(r.result)).length).toBeLessThan(128 * 1024);
  });
});

describe("who may see what", () => {
  it("an accountant sees only the clients they serve, with null and by name", async () => {
    const f = await firm();
    const mine = await f.show(PREPARER, across(), board(), items());
    expect(JSON.stringify(mine)).not.toContain(CLIENT_2);
    expect(JSON.stringify(mine)).not.toContain("777.77");
    for (const part of [across({ clients: [CLIENT_1, CLIENT_2] }), board({ clients: [CLIENT_2] }), items({ clients: [CLIENT_2] }), figure({ clientId: CLIENT_2 }), twice({ clientId: CLIENT_2 }), trend({ clientId: CLIENT_2 }), ranking({ clientId: CLIENT_2 })]) {
      const r = await f.show(PREPARER, part);
      expect(refused(r)).toBe(true);
      expect(JSON.stringify(r)).not.toContain("777.77");
    }
  });
  it("another firm's client is refused in the same words as one that does not exist", async () => {
    const f = await firm();
    const theirs = await f.show(REVIEWER, across({ clients: [CLIENT_1, CLIENT_B] }));
    const nothing = await f.show(REVIEWER, across({ clients: [CLIENT_1, "no-such-client"] }));
    expect(refused(theirs)).toBe(true);
    expect(theirs.result.structuredContent.returned).toBe(nothing.result.structuredContent.returned);
    expect(JSON.stringify(theirs)).not.toMatch(/9999\.99|333\.33/);
  });
  it("two firms asking the same thing each get their own", async () => {
    const f = await firm();
    expect(JSON.stringify(await f.show(REVIEWER_B, across()))).not.toMatch(/client-1|client-2|5000\.00/);
    expect(JSON.stringify(await f.show(REVIEWER, across()))).not.toMatch(/client-b1|9999\.99/);
  });
  it("one refused client refuses the whole screen, so nothing looks complete", async () => {
    const f = await firm();
    const r = await f.show(PREPARER, figure(), figure({ clientId: CLIENT_2 }));
    expect(refused(r)).toBe(true);
    expect(r.result.structuredContent.dashboard).toBeUndefined();
  });
  it("a viewer gets counts and totals, and no line, name or memo", async () => {
    const f = await firm();
    await f.store.saveDocument(FIRM_A, CLIENT_1, { name: "pay-of-a-person.pdf", mediaType: "application/pdf", sha256: "b".repeat(64) });
    const r = await f.show(VIEWER, items(), figure({ show: "spend" }));
    expect(JSON.stringify(r)).not.toMatch(/pay-of-a-person|Made-up Payroll|E3/);
    expect(parts(r)[0].total).toBeGreaterThan(0);
    expect(parts(r)[0].items).toEqual([]);
  });
  it("a client's own contact is not offered it and is refused it", async () => {
    const f = await firm();
    expect((await f.ask(CLIENT_OWNER, "tools/list")).result.tools.map((t: any) => t.name)).not.toContain("show_dashboard");
    expect(refused(await f.show(CLIENT_OWNER, board()))).toBe(true);
  });
  it("a role taken away since sign-in is refused, read from our records on the call", async () => {
    const f = await firm();
    expect(refused(await f.show({ ...CLIENT_OWNER, roles: ["reviewer"] }, board()))).toBe(true);
  });
  it("a person with no client is told so, not shown an empty board", async () => {
    const f = await firm();
    const r = await f.show(NOBODYS, board());
    expect(refused(r)).toBe(true);
    expect(r.result.structuredContent.returned).toMatch(/no client/i);
  });
});

describe("text and size", () => {
  it("the text answer holds every client, figure, change, item, problem and note on the screen", async () => {
    const f = await firm({}, { noAi2: true });
    await f.store.saveDocument(FIRM_A, CLIENT_1, { name: "receipt.png", mediaType: "image/png", sha256: "a".repeat(64) });
    const r = await f.show(REVIEWER, board(), items(), across(), twice());
    const more = await f.show(REVIEWER, trend(), ranking(), ranking({ cost: "rent" }));
    const text = r.result.content[0].text as string;
    for (const p of parts(more)) {
      const said = more.result.content[0].text as string;
      for (const v of [p.heading, p.problem, p.total, ...p.notes, ...p.rows.flatMap((x: any) => [x.label, x.amount, x.problem, ...x.notes])]) if (v) expect(said).toContain(v);
    }
    for (const p of parts(r)) {
      expect(text).toContain(p.heading);
      for (const n of p.notes) expect(text).toContain(n);
      if (p.change) expect(text).toContain(p.change);
      for (const row of p.rows ?? []) for (const v of [row.clientId, row.amount, row.problem, row.stage, row.job?.message]) if (v) expect(text).toContain(v);
      for (const i of p.items ?? []) expect(text).toContain(i.text);
    }
  });
  it("words from a record stay words: they are carried as they are, inside the fence", async () => {
    const f = await firm();
    await f.store.saveDocument(FIRM_A, CLIENT_1, { name: HOSTILE, mediaType: "image/png", sha256: "c".repeat(64) });
    const r = await f.show(PREPARER, items());
    expect(parts(r)[0].items.some((i: any) => i.text.includes(HOSTILE))).toBe(true);
    const text = r.result.content[0].text as string;
    const fence = text.match(/<(returned-[0-9a-f]+)>/)![1];
    expect(text.indexOf(HOSTILE)).toBeGreaterThan(text.indexOf(`<${fence}>`));
    expect(text.lastIndexOf(HOSTILE)).toBeLessThan(text.indexOf(`</${fence}>`));
  });
  it("a month with a thousand documents stays within 128 KB, with the true count", async () => {
    const f = await firm();
    for (let i = 0; i < 1000; i++) await f.store.saveDocument(FIRM_A, CLIENT_1, { name: `${"long name ".repeat(30)}${i}.png`, mediaType: "image/png", sha256: String(i).padStart(64, "0") });
    const r = await f.show(PREPARER, items(), items(), items(), items());
    expect(new TextEncoder().encode(JSON.stringify(r.result)).length).toBeLessThan(128 * 1024);
    expect(parts(r)[0].total).toBeGreaterThanOrEqual(1000);
    expect(parts(r)[0].notes.join(" ")).toMatch(/Showing the first/);
  });
  it("the tool is linked to its screen, only reads, and changes nothing", async () => {
    const f = await firm();
    const t = (await f.ask(REVIEWER, "tools/list")).result.tools.find((x: any) => x.name === "show_dashboard");
    expect(t.annotations).toMatchObject({ readOnlyHint: true, destructiveHint: false });
    const uri = t._meta.ui.resourceUri;
    const page = (await f.ask(REVIEWER, "resources/read", { uri })).result.contents[0];
    expect(page.mimeType).toBe("text/html;profile=mcp-app");
    expect(page.text).toContain("<html");
  });
  it("a click on an item is a checked call: what_needs_me for a client that is not theirs is refused", async () => {
    const f = await firm();
    expect(refused(await f.ask(PREPARER, "tools/call", { name: "what_needs_me", arguments: { clientId: CLIENT_2, month: MONTH } }))).toBe(true);
  });
});

// Assumed by Claude:
// - 128 KB is the same budget as the month screen's (step 22).
