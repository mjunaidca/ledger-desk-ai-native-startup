// Step 26: the import's package check (src/import/package.ts), written before the code it tests.
// The founder's risks (20 December 2026, from their claude.ai thread's list): (d) the made-up statement has our own
// mistakes; (e) a big file runs out of CPU partway through. Risks (a), (b) and (c) are in test/import-door.test.ts and
// test/native/import.node.ts. Copperleaf's package is synthetic (venture/evidence/rehearsals/copperleaf/README.md).
import { describe, expect, it } from "vitest";
import { fakeAdapter, type BooksSeed } from "../src/dsor/adapters";
import { createDoor } from "../src/dsor/door";
import { memoryStore } from "../src/dsor/store";
import type { Caller } from "../src/dsor/types";
import { checkImport, IMPORT_LIMITS, type CheckedImport, type ImportFile } from "../src/import/package";
import { proveMonth } from "../src/prove/prove";
import { admittedRules } from "../src/rules/admitted";
import { booksFrom, COPPERLEAF } from "./import-kit";

const MONTH = "2026-10";
/** The package with one file's text changed. */
const changed = (name: string, edit: (text: string) => string): ImportFile[] => COPPERLEAF.map((f) => (f.name === name ? { ...f, text: edit(f.text) } : f));
const accepted = async (files: ImportFile[] = COPPERLEAF): Promise<CheckedImport> => {
  const r = await checkImport(files, MONTH);
  if (!r.ok) throw new Error(`refused: ${r.problems.join(" / ")}`);
  return r.checked;
};
const refused = async (files: ImportFile[], month = MONTH): Promise<string[]> => {
  const r = await checkImport(files, month);
  expect(r.ok, "the package should have been refused whole").toBe(false);
  expect("checked" in r, "a refused package gives nothing to load").toBe(false);
  return r.ok ? [] : r.problems;
};

describe("the import's package check: Copperleaf's October (synthetic)", () => {
  it("accepts the whole package and says what it holds", async () => {
    const c = await accepted();
    expect(c.month).toBe(MONTH);
    expect(c.packageSha256).toMatch(/^[0-9a-f]{64}$/);
    expect(c.files).toHaveLength(17);
    expect(c.files.every((f) => /^[0-9a-f]{64}$/.test(f.sha256) && f.bytes > 0)).toBe(true);
    expect(c.statements.map((s) => s.recon)).toEqual(["R01", "R03", "R04", "R05", "R06", "R07", "R08", "R09", "R10", "R11", "R18", "R27"]);
    expect(c.reconAccounts.R04).toBe("27100");
    expect(c.flags).toHaveLength(4);
    expect(c.holdingAccounts).toEqual(["14900"]);
    expect(c.totals).toEqual({ trialBalanceDebits: expect.stringMatching(/^\d+\.\d{2}$/), ledgerLines: 287, entries: 137 });
    // Last month's opening entry, then one entry per ledger ID; every entry balances.
    expect(c.rows.entries).toHaveLength(138);
    expect(c.rows.closed).toBe("2026-09");
    for (const e of c.rows.entries) expect(e.lines.reduce((s, l) => s + Math.round(Number(l.amount) * 100), 0)).toBe(0);
  });

  it("gives each statement the fingerprint of the file it came from", async () => {
    const c = await accepted();
    const bankSha = c.files.find((f) => f.name === "bank-statement.csv")!.sha256;
    expect(c.statements.find((s) => s.recon === "R01")!.fingerprint).toBe(`sha256:${bankSha}`);
  });

  it("names the same package by the same fingerprint, and any changed byte gives another", async () => {
    const a = await accepted();
    const b = await accepted([...COPPERLEAF].reverse());
    expect(b.packageSha256).toBe(a.packageSha256);
    const c = await accepted(changed("pending-ask-owner.csv", (t) => `${t}\n`));
    expect(c.packageSha256).not.toBe(a.packageSha256);
  });
});

describe("risk (d): the made-up statement has our own mistakes", () => {
  // Proved the way the month proves it, the package must show exactly the three breaks the answer key plants
  // (R01 45.00, R03 212.77, R04 311.27) and nothing else. Any other difference is a mistake of ours in the made-up files.
  async function proved(c: CheckedImport) {
    const firmId = "firm-rehearsal";
    const clientId = "copperleaf";
    const ai: Caller = { userId: "ai-copperleaf", firmId, roles: ["preparer"], kind: "ai" };
    const seed: BooksSeed = booksFrom(c, firmId, clientId);
    const store = memoryStore();
    await store.seed({ firmId, exceptionLimit: "1000.00", members: [{ userId: ai.userId, roles: ["preparer"], kind: "ai" }], clients: [{ clientId, adapter: "fake", knownVendors: [], reconAccounts: c.reconAccounts }], assignments: [{ userId: ai.userId, clientId }] });
    const rules = admittedRules();
    const now = () => new Date("2026-11-03T09:00:00Z");
    const door = createDoor({ store, adapterFor: () => fakeAdapter([seed]), rules, linkSecret: "test-link-secret-test-link-secret", now });
    const documents = c.statements.map((s) => ({ ...s, origin: "observed" as const, pulledAt: "2026-11-01T09:00:00.000Z" }));
    return proveMonth({ door, store, rulebookVersion: rules.version, now }, ai, { clientId, month: MONTH, documents });
  }

  it("proves to exactly the three planted breaks, with nothing missing and no other difference", async () => {
    const r = await proved(await accepted());
    expect(r.stopped).toBeUndefined();
    expect(r.workpapers).toHaveLength(12);
    expect(r.workpapers.filter((w) => w.status === "break").map((w) => [w.recon, w.difference])).toEqual([
      ["R01", "45.00"],
      ["R03", "212.77"],
      ["R04", "311.27"],
    ]);
    expect(r.workpapers.filter((w) => w.status !== "break").every((w) => w.status === "proved")).toBe(true);
    expect(r.questions).toEqual([]);
  });
});

describe("refused whole, with every problem named and nothing to load", () => {
  it("an entry whose lines do not add up to zero", async () => {
    const p = await refused(changed("ledger.csv", (t) => t.replace(/^(CL-1001-1,2026-10-01,11000,)615\.76/m, "$1615.77")));
    expect(p.join(" ")).toMatch(/entry CL-1001: its lines add up to 0\.01, not 0\.00/);
  });
  it("a line in an account that is not on the chart", async () => {
    const p = await refused(changed("ledger.csv", (t) => t.replace(/^(CL-1001-1,2026-10-01,)11000,/m, "$111999,")));
    expect(p.join(" ")).toMatch(/account 11999 is not on the chart of accounts/);
  });
  it("a trial balance whose debits and credits differ", async () => {
    const p = await refused(changed("trial-balance.csv", (t) => t.replace(/^10100,Operating checking,723197\.88,/m, "10100,Operating checking,723197.98,")));
    expect(p.join(" ")).toMatch(/debits .* and credits .* differ by 0\.10/);
  });
  it("books that do not agree with themselves (opening plus the ledger is not the trial balance)", async () => {
    const p = await refused(changed("opening-balances-2026-09-30.csv", (t) => t.replace(/^10100,Operating checking,412860\.55$/m, "10100,Operating checking,412860.65").replace(/^39000,([^,]*),(-?[\d.]+)$/m, (_m, n: string, b: string) => `39000,${n},${(Number(b) - 0.1).toFixed(2)}`)));
    expect(p.join(" ")).toMatch(/Account 10100: the opening balance 412860\.65 plus the ledger/);
  });
  it("a missing file", async () => {
    const p = await refused(COPPERLEAF.filter((f) => f.name !== "statements.csv"));
    expect(p).toEqual(["statements.csv is missing (the statements)."]);
  });
  it("a statement whose document is not in the package", async () => {
    const p = await refused(COPPERLEAF.filter((f) => f.name !== "loan-statement.csv"));
    expect(p.join(" ")).toMatch(/R04's document "loan-statement\.csv" is not in the package/);
  });
  it("a statement dated outside the month", async () => {
    const p = await refused(changed("statements.csv", (t) => t.replace("R03,21100,2026-10-31", "R03,21100,2026-09-30")));
    expect(p.join(" ")).toMatch(/R03 is as of "2026-09-30", not 2026-10-31/);
  });
  it("a month that is not YYYY-MM", async () => {
    expect(await refused(COPPERLEAF, "October")).toEqual(['The month must be YYYY-MM; "October" is not.']);
  });
});

describe("risk (e): a big file runs out of CPU partway through", () => {
  // The limits are checked before any file is read, so a package too big to check inside one request is refused
  // cheaply and whole; nothing is half-read. (All or nothing in the database: test/native/import.node.ts.)
  it("refuses too many files before reading any", async () => {
    // The numbers are written out, so raising a limit makes this test fail until someone measures again (risk e).
    expect(IMPORT_LIMITS).toEqual({ files: 40, bytes: 256_000, ledgerLines: 5_000 });
    const many = Array.from({ length: 41 }, (_, i) => ({ name: `f${i}.csv`, text: "x" }));
    expect(await refused(many)).toEqual(["41 files were sent; a package holds at most 40."]);
  });
  it("refuses a package over the byte limit before reading any", async () => {
    const p = await refused([...COPPERLEAF, { name: "padding.csv", text: "x".repeat(IMPORT_LIMITS.bytes) }]);
    expect(p).toHaveLength(1);
    expect(p[0]).toMatch(/at most 256000 can be checked at once/);
  });
  it("refuses a ledger over the line limit before reading it", async () => {
    const long = `Id,Date,Account,Amount,Memo,Vendor,Cleared\n${"X-1,2026-10-01,10100,1.00,,,\n".repeat(IMPORT_LIMITS.ledgerLines + 5)}`;
    const p = await refused(changed("ledger.csv", () => long.slice(0, 200_000)));
    expect(p).toEqual([`ledger.csv has more than ${IMPORT_LIMITS.ledgerLines} lines; send the month in a smaller package.`]);
  });
});
