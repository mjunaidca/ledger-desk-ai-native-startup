// Step 20, stage 8b: one made-up client added to a firm that signed up on the dev branch, so a month can run end
// to end before a screen for clients exists. Written before src/db/dev-client.ts was run anywhere but here.
// Everything is made up; the people are rows in Better Auth's own tables, as sign-up and an invitation leave them.
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { addMadeUpClient, costTwice, DEV_AI_ID, DEV_CLIENT_ID, inMonth, oneCardBreak } from "../../src/db/dev-client";
import { setUpDatabase } from "../../src/db/dev-setup";
import { realFirmWorld } from "../../src/month/real-firm";
import type { SourceDocument } from "../../src/prove/types";
import { sampleClient, sampleWorkClient } from "../../src/sample/template";
import { agreeingDocuments, booksSeed, MONTH } from "../kit";
import { freshLedger } from "./harness.mjs";

// Step 20, Telegram on staging (14 December 2026): a chat message is about the current month, December.
describe("a made-up client whose books are moved to another month", () => {
  it("madeup-hvac-4 in December: December open with the same activity, November closed, and its month loads", async () => {
    const { d, q, add } = await signedUpFirm();
    const r = await add({ clientId: "madeup-hvac-4", books: inMonth(booksSeed({ firmId: FIRM, clientId: "madeup-hvac-4" }), MONTH, "2026-12"), statements: inMonth(agreeingDocuments(), MONTH, "2026-12") });
    expect(r.ok).toBe(true);
    expect(await q("SELECT month, status FROM ledger_periods WHERE firm_id = $1 AND client_id = 'madeup-hvac-4' ORDER BY month", [FIRM])).toEqual([
      { month: "2026-11", status: "closed" },
      { month: "2026-12", status: "open" },
    ]);
    const w = await realFirmWorld(d.records, { firmId: FIRM, clientId: "madeup-hvac-4", month: "2026-12" }, { linkSecret: "test-only-link-secret-0123456789abcdef", budgetUsd: "1.00", nowMs: Date.now() });
    expect(w.ok && w.world.documents["madeup-hvac-4"]?.length).toBe(12);
  });

  it("refuses a month that is not YYYY-MM", () => {
    for (const m of ["2026-13", "December", "2026-1", "2026-12; DROP TABLE x"]) expect(() => inMonth({ a: MONTH }, MONTH, m)).toThrow("is not a month");
    expect(inMonth({ date: `${MONTH}-21`, month: MONTH }, MONTH, "2026-12")).toEqual({ date: "2026-12-21", month: "2026-12" });
  });
});

type Db = Awaited<ReturnType<typeof freshLedger>>;
const open: Db[] = [];
afterEach(async () => {
  for (const d of open.splice(0)) await d.close();
});
const read = (path: string) => readFileSync(decodeURIComponent(new URL(`../../${path}`, import.meta.url).pathname), "utf8");
const FIRM = "org-made-up-1";

async function signedUpFirm() {
  const d = await freshLedger();
  open.push(d);
  const q = (text: string, params?: unknown[]) => d.ownerPool.query(text, params).then((r: { rows: Array<Record<string, unknown>> }) => r.rows);
  await setUpDatabase(q, read, {}, { worker: `t_w_${process.pid}`, auth: `t_a_${process.pid}` });
  const now = new Date().toISOString();
  const person = (id: string, email: string) => q(`INSERT INTO "user" (id, name, email, "emailVerified", "createdAt", "updatedAt") VALUES ($1, $1, $2, false, $3, $3)`, [id, email, now]);
  await person("u-owner", "owner@example.test");
  await person("u-rev", "Reviewer@Example.test");
  await person("u-prep", "preparer@example.test");
  await person("u-out", "outsider@example.test");
  await q(`INSERT INTO organization (id, name, slug, "createdAt") VALUES ($1, 'Made-up Firm', 'made-up-firm', $2)`, [FIRM, now]);
  // The trigger from src/auth/postgres.sql copies each member into door_firms and door_members.
  for (const [id, user, role] of [["m1", "u-owner", "owner"], ["m2", "u-rev", "reviewer"], ["m3", "u-prep", "preparer"]]) {
    await q(`INSERT INTO member (id, "organizationId", "userId", role, "createdAt") VALUES ($1, $2, $3, $4, $5)`, [id, FIRM, user, role, now]);
  }
  const add = async (over: Partial<Parameters<typeof addMadeUpClient>[1]> = {}) => {
    const c = await d.ownerPool.connect();
    try {
      await c.query("BEGIN");
      const out = await addMadeUpClient((t, p) => c.query(t, p).then((r: { rows: Array<Record<string, unknown>> }) => r.rows), {
        firmId: FIRM, reviewerEmail: "reviewer@example.test", preparerEmail: "preparer@example.test",
        books: booksSeed({ firmId: FIRM, clientId: DEV_CLIENT_ID }), statements: agreeingDocuments(), knownVendors: ["Sample Supply Co", "Sample Fuel Stop"], ...over,
      });
      await c.query("COMMIT");
      return { ok: true as const, out };
    } catch (e) {
      await c.query("ROLLBACK");
      return { ok: false as const, error: (e as Error).message };
    } finally {
      c.release();
    }
  };
  return { d, q, add };
}

describe("adding one made-up client on the dev branch", () => {
  it("adds the client, its AI preparer, the assignments and the books; the month then loads as a real firm", async () => {
    const { d, q, add } = await signedUpFirm();
    const r = await add();
    expect(r.ok).toBe(true);
    expect(r.ok && r.out).toEqual([
      `client ${DEV_CLIENT_ID}: added, on our own ledger, with 12 made-up statements`,
      `AI preparer ${DEV_AI_ID}: added`,
      "assigned: the AI preparer, the reviewer, the preparer",
      "books for 2026-11: 14 accounts, 2026-10 closed, 2026-11 open with 3 made-up lines",
    ]);
    expect(await q("SELECT user_id, roles, kind FROM door_members WHERE firm_id = $1 AND kind = 'ai'", [FIRM])).toEqual([{ user_id: DEV_AI_ID, roles: ["preparer"], kind: "ai" }]);
    const w = await realFirmWorld(d.records, { firmId: FIRM, clientId: DEV_CLIENT_ID, month: "2026-11" }, { linkSecret: "test-only-link-secret-0123456789abcdef", budgetUsd: "1.00", nowMs: Date.now() });
    expect(w.ok && w.world.reviewer.userId).toBe("u-rev");
    expect(w.ok && w.world.ai.userId).toBe(DEV_AI_ID);
    expect(w.ok && w.world.documents[DEV_CLIENT_ID]?.length).toBe(12);
    // The books balance: the ledger's own check refuses an unbalanced entry, so the totals by account must sum to zero.
    const [sum] = await q("SELECT sum(amount)::text AS total FROM ledger_lines WHERE firm_id = $1 AND client_id = $2", [FIRM, DEV_CLIENT_ID]);
    expect(sum?.total).toBe("0.00");
  });

  it("step 45: a client on QuickBooks gets its reviewer and its settings, and no books, papers or connection of ours", async () => {
    const { q, add } = await signedUpFirm();
    const r = await add({ quickbooks: true, statements: [] });
    expect(r.ok && r.out[0]).toBe(`client ${DEV_CLIENT_ID}: added, on QuickBooks and not connected yet, with 0 made-up statements`);
    expect(await q("SELECT settings ->> 'adapter' AS adapter FROM door_clients WHERE firm_id = $1", [FIRM])).toEqual([{ adapter: "quickbooks-online" }]);
    expect(await q("SELECT user_id FROM door_assignments WHERE firm_id = $1 AND user_id = 'u-rev'", [FIRM])).toHaveLength(1);
    expect(await q("SELECT (SELECT count(*)::int FROM ledger_accounts) AS accounts, (SELECT count(*)::int FROM ledger_lines) AS lines, (SELECT count(*)::int FROM door_client_connections) AS connections")).toEqual([{ accounts: 0, lines: 0, connections: 0 }]);
  });

  it("refuses a reviewer who is not a reviewer in the firm, and changes nothing", async () => {
    const { q, add } = await signedUpFirm();
    expect(await add({ reviewerEmail: "preparer@example.test" })).toEqual({ ok: false, error: "preparer@example.test is a preparer in this firm, not a reviewer. Change their role first." });
    expect(await add({ reviewerEmail: "owner@example.test" })).toEqual({ ok: false, error: "owner@example.test is an owner in this firm, not a reviewer. Change their role first." });
    expect(await q("SELECT count(*)::int AS n FROM door_clients WHERE firm_id = $1", [FIRM])).toEqual([{ n: 0 }]);
    expect(await q("SELECT count(*)::int AS n FROM ledger_accounts WHERE firm_id = $1", [FIRM])).toEqual([{ n: 0 }]);
  });

  // Step 24 (founder's decision, 18 December 2026): roles are a list. A small firm's owner may be its reviewer too.
  it("takes an owner who is also a reviewer as the client's reviewer, and the month's reviewer holds both roles", async () => {
    const { d, q, add } = await signedUpFirm();
    await q(`UPDATE member SET role = 'owner,reviewer' WHERE id = 'm1'`);
    const r = await add({ reviewerEmail: "owner@example.test" });
    expect(r.ok, r.ok ? "" : r.error).toBe(true);
    const w = await realFirmWorld(d.records, { firmId: FIRM, clientId: DEV_CLIENT_ID, month: "2026-11" }, { linkSecret: "test-only-link-secret-0123456789abcdef", budgetUsd: "1.00", nowMs: Date.now() });
    expect(w.ok && w.world.reviewer).toEqual({ userId: "u-owner", firmId: FIRM, roles: ["owner", "reviewer"], kind: "human" });
  });

  // Codex's review of the solo change, 18 December 2026, finding 4: one person may be both; they are assigned once.
  it("takes one person who is both reviewer and preparer as both, and assigns them once", async () => {
    const { q, add } = await signedUpFirm();
    await q(`UPDATE member SET role = 'reviewer,preparer' WHERE id = 'm2'`);
    const r = await add({ preparerEmail: "reviewer@example.test" });
    expect(r.ok, r.ok ? "" : r.error).toBe(true);
    expect(await q("SELECT user_id FROM door_assignments WHERE firm_id = $1 AND user_id = 'u-rev'", [FIRM])).toEqual([{ user_id: "u-rev" }]);
  });

  it("refuses a person who is not in the firm, even a reviewer of another firm, and a firm that does not exist", async () => {
    const { q, add } = await signedUpFirm();
    const now = new Date().toISOString();
    await q(`INSERT INTO organization (id, name, slug, "createdAt") VALUES ('org-other', 'Other Made-up Firm', 'other-made-up', $1)`, [now]);
    await q(`INSERT INTO member (id, "organizationId", "userId", role, "createdAt") VALUES ('m9', 'org-other', 'u-out', 'reviewer', $1)`, [now]);
    expect(await add({ reviewerEmail: "outsider@example.test" })).toEqual({ ok: false, error: "outsider@example.test is not a member of this firm. Invite them as reviewer and have them accept first." });
    expect(await add({ firmId: "org-nobody" })).toEqual({ ok: false, error: "No firm org-nobody in the records. Create the firm on the sign-in screen first." });
  });

  it("run twice, the second run changes nothing", async () => {
    const { q, add } = await signedUpFirm();
    expect((await add()).ok).toBe(true);
    expect(await add()).toEqual({ ok: false, error: `The firm already has ${DEV_CLIENT_ID}. Nothing was changed.` });
    expect(await q("SELECT count(*)::int AS n FROM ledger_entries WHERE firm_id = $1", [FIRM])).toEqual([{ n: 2 }]);
  });
});

// Step 20, stage 8j (14 December 2026): a second made-up client with one real break, because the first live month
// on staging (madeup-hvac-1, November 2026) had nothing for the AI preparer to find and October 2026 is closed.
describe("a second made-up client, with one break on the card statement", () => {
  it("adds madeup-hvac-2 beside madeup-hvac-1, with its own AI preparer and its own books", async () => {
    const { d, q, add } = await signedUpFirm();
    expect((await add()).ok).toBe(true);
    const r = await add({ clientId: "madeup-hvac-2", statements: oneCardBreak(agreeingDocuments()) });
    expect(r.ok && r.out[0]).toBe("client madeup-hvac-2: added, on our own ledger, with 12 made-up statements");
    expect(r.ok && r.out[1]).toBe("AI preparer ai-madeup-hvac-2: added");
    expect(await q("SELECT client_id, count(*)::int AS n FROM ledger_accounts WHERE firm_id = $1 GROUP BY client_id ORDER BY client_id", [FIRM])).toEqual([
      { client_id: DEV_CLIENT_ID, n: 14 },
      { client_id: "madeup-hvac-2", n: 14 },
    ]);
    expect(await q("SELECT user_id FROM door_assignments WHERE firm_id = $1 AND client_id = 'madeup-hvac-2' ORDER BY user_id", [FIRM])).toEqual([{ user_id: "ai-madeup-hvac-2" }, { user_id: "u-prep" }, { user_id: "u-rev" }]);
    const w = await realFirmWorld(d.records, { firmId: FIRM, clientId: "madeup-hvac-2", month: "2026-11" }, { linkSecret: "test-only-link-secret-0123456789abcdef", budgetUsd: "1.00", nowMs: Date.now() });
    expect(w.ok && w.world.ai.userId).toBe("ai-madeup-hvac-2");
    expect(w.ok && w.world.documents["madeup-hvac-2"]?.find((x) => x.recon === "R03")?.balance).toBe("-990.10");
    expect(w.ok && w.world.documents["madeup-hvac-2"]?.find((x) => x.recon === "R01")?.balance).toBe("18550.40");
  });

  it("a client whose books hold one cost twice (step 21): the bank account is 420.00 lower, the statements are unchanged", async () => {
    const { q, add } = await signedUpFirm();
    const r = await add({ clientId: "madeup-hvac-5", books: costTwice(booksSeed({ firmId: FIRM, clientId: "madeup-hvac-5" })) });
    if (!r.ok) throw new Error(r.error);
    expect(r.ok).toBe(true);
    expect(await q("SELECT sum(amount)::text AS balance FROM ledger_lines WHERE firm_id = $1 AND client_id = 'madeup-hvac-5' AND account = '10100'", [FIRM])).toEqual([{ balance: "17830.40" }]);
    expect(await q("SELECT line_ref FROM ledger_lines WHERE firm_id = $1 AND client_id = 'madeup-hvac-5' AND account = '10100' AND amount = -420.00 ORDER BY line_ref", [FIRM])).toEqual([{ line_ref: "L1" }, { line_ref: "L1-again" }]);
  });

  it("refuses a client ID that is not madeup-hvac-<number>, and changes nothing", async () => {
    const { q, add } = await signedUpFirm();
    for (const clientId of ["client-1", "madeup-hvac-", "madeup-hvac-2; DROP TABLE x", "MADEUP-HVAC-2", "madeup-hvac-1234"]) {
      expect(await add({ clientId })).toEqual({ ok: false, error: `${clientId} is not a made-up client ID (madeup-hvac-1 to madeup-hvac-999). Nothing was changed.` });
    }
    expect(await q("SELECT count(*)::int AS n FROM door_clients WHERE firm_id = $1", [FIRM])).toEqual([{ n: 0 }]);
  });

  it("the card statement says 990.10 where the books say 940.10; every other statement is unchanged", () => {
    const before = agreeingDocuments();
    const after = oneCardBreak(before);
    expect(after.find((x) => x.recon === "R03")).toEqual({ ...before.find((x) => x.recon === "R03"), balance: "-990.10", fingerprint: "sha256:doc-R03-one-break" });
    expect(after.filter((x) => x.recon !== "R03")).toEqual(before.filter((x) => x.recon !== "R03"));
    expect(before.find((x) => x.recon === "R03")?.balance).toBe("-940.10");
  });
});

// The founder, 19 December 2026, on staging: "The AI note repeats line L1 twice ('L1' and 'L1-again'). Find why the
// same line is listed twice." It is not one line listed twice. costTwice puts the first bank payment into the made-up
// books a second time, on purpose (step 21), so the bank account has a real line to explain. Our own ledger keeps the
// supplier on the entry, and the made-up month is one entry with none, so the "recorded twice" check cannot pair the
// two (src/prove/explain.ts needs a supplier): each was named only as "a line for exactly the difference", and nothing
// said the second was a copy of the first. The first test proves the cause; the second, the fix: the copy says so.
describe("L1 and L1-again in the made-up books", () => {
  const DEC = new Date("2026-12-19T12:00:00.000Z");
  const toCents = (t: string) => Math.round(Number(t) * 100);
  const samples: Array<[string, ReturnType<typeof sampleClient>]> = [["mock_sample", sampleClient(DEC)], ["mock_sample_2", sampleWorkClient(DEC)]];

  it.each(samples)("%s: L1 is in the books once and L1-again once, same account and amount, and the bank is short by exactly that amount", (_name, s) => {
    const lines = s.rows.entries.flatMap((e) => e.lines);
    const refs = lines.map((l) => l.ref).filter((r): r is string => !!r);
    // No line ID appears twice: L1-again is a second line of its own, not L1 read twice.
    expect(refs.length).toBe(new Set(refs).size);
    const l1 = lines.filter((l) => l.ref === "L1");
    const again = lines.filter((l) => l.ref === "L1-again");
    expect(l1).toHaveLength(1);
    expect(again).toHaveLength(1);
    expect({ account: again[0]!.account, amount: again[0]!.amount }).toEqual({ account: l1[0]!.account, amount: l1[0]!.amount });
    // The books' bank balance against the statement and its listed items: short by one L1, nothing else.
    const books = lines.filter((l) => l.account === "10100").reduce((sum, l) => sum + toCents(l.amount), 0);
    const r01 = (s.settings.madeUpStatements as SourceDocument[]).find((d) => d.recon === "R01")!;
    const statement = toCents(r01.balance) + (r01.items ?? []).reduce((sum, i) => sum + toCents(i.amount), 0);
    expect(books - statement).toBe(toCents(l1[0]!.amount));
  });

  it.each(samples)("%s: L1-again says plainly that it is the same payment as L1, entered a second time", (_name, s) => {
    const again = s.rows.entries.flatMap((e) => e.lines).find((l) => l.ref === "L1-again")!;
    expect(again.memo).toBe("Parts (the same payment as line L1, entered a second time)");
  });

  it("costTwice, as the dev script uses it: the copy is a day later, and its memo says whose copy it is", () => {
    const books = costTwice(booksSeed({ firmId: FIRM, clientId: "madeup-hvac-5" }));
    const first = books.lines.find((l) => l.id === "L1")!;
    const again = books.lines.find((l) => l.id === "L1-again")!;
    expect(again).toEqual({ ...first, id: "L1-again", date: "2026-11-04", memo: `${first.memo} (the same payment as line L1, entered a second time)` });
    expect(books.lines.filter((l) => l.id === "L1")).toHaveLength(1);
  });
});
