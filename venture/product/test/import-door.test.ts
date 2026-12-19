// Step 26 (the founder's yes of 20 December 2026): bringing a client's month in, through the governed door.
// "It goes through the governed door with its evidence (file fingerprint, who, when), never edits the database by
// hand, and refuses the same file twice." The founder's risks, each with a test here or in test/native/import.node.ts:
//   (a) the same file imported twice           (b) one firm's file lands in another firm's client
//   (c) Copperleaf's chart treated as approved too early   (d) the made-up statement has our own mistakes
//   (e) a big file runs out of CPU partway through
import { describe, expect, it } from "vitest";
import { fakeAdapter } from "../src/dsor/adapters";
import { createDoor } from "../src/dsor/door";
import { memoryStore } from "../src/dsor/store";
import type { Caller, ImportRequest } from "../src/dsor/types";
import { checkImport, type CheckedImport, type ImportFile } from "../src/import/package";
import { startMonthAs } from "../src/month/start";
import { proveMonth } from "../src/prove/prove";
import { admittedRules } from "../src/rules/admitted";
import { booksFrom, COPPERLEAF } from "./import-kit";
import { AI, FIRM_A, FIRM_B, firmSeed, LINK_SECRET, PREPARER, REVIEWER, REVIEWER_B } from "./kit";

const MONTH = "2026-10";
const CLIENT = "copperleaf";
const NOW = new Date("2026-11-03T09:00:00.000Z");
const OWNER: Caller = { userId: "u-owner", firmId: FIRM_A, roles: ["owner"], kind: "human" };
const PREPARER_B: Caller = { userId: "u-preparer-b", firmId: FIRM_B, roles: ["preparer"], kind: "human" };

async function checked(files: ImportFile[] = COPPERLEAF): Promise<CheckedImport> {
  const r = await checkImport(files, MONTH);
  if (!r.ok) throw new Error(r.problems.join(" / "));
  return r.checked;
}

async function setUp() {
  const store = memoryStore();
  const a = firmSeed(FIRM_A);
  await store.seed({ ...a, members: [...a.members, { userId: OWNER.userId, roles: ["owner"], kind: "human" }] });
  const b = firmSeed(FIRM_B);
  await store.seed({ ...b, members: [...b.members, { userId: PREPARER_B.userId, roles: ["preparer"], kind: "human" }] });
  const c = await checked();
  const rules = admittedRules();
  const door = createDoor({ store, adapterFor: (books) => fakeAdapter([booksFrom(c, books.firmId, books.clientId)]), rules, linkSecret: LINK_SECRET, now: () => NOW });
  const order: string[] = [];
  const kept: Array<{ name: string; sha256: string; text: string }> = [];
  const load = store.loadImport.bind(store);
  store.loadImport = async (...args) => {
    order.push(`load:${(await store.decisions()).at(-1)?.operation}`);
    return load(...args);
  };
  const req = (over: Partial<ImportRequest> = {}): ImportRequest => ({
    clientId: CLIENT,
    clientName: "Copperleaf Supply (synthetic)",
    month: MONTH,
    reviewerUserId: REVIEWER.userId,
    files: COPPERLEAF,
    keep: async (files) => {
      order.push("keep");
      kept.push(...files);
    },
    ...over,
  });
  return { store, door, rules, c, req, order, kept };
}

describe("bringing a month in through the door", () => {
  it("a preparer brings Copperleaf's October in: the decision first, then each file kept by its fingerprint, then the load", async () => {
    const { store, door, c, req, order, kept } = await setUp();
    const r = await door.importMonth(PREPARER, req());
    expect(r.ok && r.outcome).toBe("IMPORTED");
    expect(r.ok && r.value).toMatchObject({ clientId: CLIENT, month: MONTH, fingerprint: `sha256:${c.packageSha256}`, reviewerUserId: REVIEWER.userId, totals: { ledgerLines: 287, entries: 137 } });
    expect(r.ok && r.value.files).toHaveLength(17);
    expect(order).toEqual(["keep", "load:import_month"]);
    expect(kept.map((f) => f.sha256)).toEqual(c.files.map((f) => f.sha256));
    const d = (await store.decisions()).at(-1)!;
    expect(d).toMatchObject({ operation: "import_month", callerId: PREPARER.userId, firmId: FIRM_A, clientId: CLIENT, outcome: "ALLOW" });
    expect(d.reason).toContain(`sha256:${c.packageSha256}`);
    expect((await store.client(FIRM_A, CLIENT))?.import).toMatchObject({ fingerprint: `sha256:${c.packageSha256}`, month: MONTH, by: PREPARER.userId, at: expect.any(String), flags: c.flags, totals: c.totals });
    expect(await store.assigned(FIRM_A, REVIEWER.userId, CLIENT)).toBe(true);
    expect(await store.assigned(FIRM_A, `ai-${CLIENT}`, CLIENT)).toBe(true);
  });

  it("the AI, a reviewer alone and an unknown person are refused, each refusal recorded, and nothing is kept or loaded", async () => {
    const { store, door, req, order } = await setUp();
    for (const who of [AI, REVIEWER, { ...PREPARER, userId: "u-nobody" }]) {
      const r = await door.importMonth(who, req());
      expect(r.ok).toBe(false);
      expect(!r.ok && r.code).toMatch(/AUTHORIZATION_DENIED|AUTHENTICATION_REQUIRED/);
    }
    expect((await store.decisions()).filter((d) => d.operation === "import_month").map((d) => d.outcome)).toEqual(["DENY", "DENY", "DENY"]);
    expect(order).toEqual([]);
    expect(await store.client(FIRM_A, CLIENT)).toBeNull();
  });

  it("refuses a package with one problem whole: nothing kept, nothing loaded, and the problem named", async () => {
    const { store, door, req, order } = await setUp();
    const files = COPPERLEAF.map((f) => (f.name === "ledger.csv" ? { ...f, text: f.text.replace(/^(CL-1001-1,[^\n]*?,)(-?\d+\.\d\d)(,)/m, (_m, a: string, amt: string, z: string) => `${a}${(Number(amt) + 0.01).toFixed(2)}${z}`) } : f));
    const r = await door.importMonth(PREPARER, req({ files }));
    expect(r.ok).toBe(false);
    expect(!r.ok && r.code).toBe("VALIDATION_FAILED");
    expect(!r.ok && r.message).toMatch(/^The package was refused whole, so nothing was kept or loaded\./);
    expect(!r.ok && r.message).toContain("CL-1001");
    expect(order).toEqual([]);
    expect(await store.client(FIRM_A, CLIENT)).toBeNull();
  });

  it("names a reviewer who is a reviewer of this firm, a client ID that is new and not a sample's, and a name", async () => {
    const { door, req, order } = await setUp();
    expect(await door.importMonth(PREPARER, req({ reviewerUserId: REVIEWER_B.userId }))).toMatchObject({ ok: false, code: "VALIDATION_FAILED", message: expect.stringMatching(/not a reviewer of this firm/) });
    expect(await door.importMonth(PREPARER, req({ reviewerUserId: PREPARER.userId }))).toMatchObject({ ok: false, code: "VALIDATION_FAILED" });
    expect(await door.importMonth(PREPARER, req({ reviewerUserId: AI.userId }))).toMatchObject({ ok: false, code: "VALIDATION_FAILED" });
    expect(await door.importMonth(PREPARER, req({ clientId: "mock_sample" }))).toMatchObject({ ok: false, code: "VALIDATION_FAILED" });
    expect(await door.importMonth(PREPARER, req({ clientId: "client-1" }))).toMatchObject({ ok: false, code: "VALIDATION_FAILED" });
    expect(await door.importMonth(PREPARER, req({ clientName: "  " }))).toMatchObject({ ok: false, code: "VALIDATION_FAILED" });
    expect(order).toEqual([]);
  });

  it("a client the firm already has is never overwritten", async () => {
    const { store, door, req, order } = await setUp();
    expect(await door.importMonth(OWNER, req({ clientId: "client_one" }))).toMatchObject({ ok: true });
    order.length = 0;
    const files = COPPERLEAF.map((f) => (f.name === "pending-ask-owner.csv" ? { ...f, text: `${f.text}\n` } : f));
    expect(await door.importMonth(OWNER, req({ clientId: "client_one", files }))).toMatchObject({ ok: false, code: "CONFLICT" });
    expect(order).toEqual([]);
    expect((await store.client(FIRM_A, "client_one"))?.import?.by).toBe(OWNER.userId);
  });

  it("when the files cannot be kept as evidence, nothing is loaded and the refusal is recorded", async () => {
    const { store, door, req, order } = await setUp();
    const r = await door.importMonth(PREPARER, req({ keep: async () => Promise.reject(new Error("R2 is down")) }));
    expect(r).toMatchObject({ ok: false, code: "EVIDENCE_STORE_UNAVAILABLE", message: "The files could not be kept as evidence, so nothing was loaded. Send the package again." });
    expect(order).toEqual([]);
    expect(await store.client(FIRM_A, CLIENT)).toBeNull();
    expect((await store.decisions()).slice(-2).map((d) => d.outcome)).toEqual(["ALLOW", "DENY"]);
  });
});

describe("risk (a): the same file imported twice", () => {
  it("the same package is refused under the same or another client ID, and the refusal is recorded against it", async () => {
    const { store, door, req } = await setUp();
    expect((await door.importMonth(PREPARER, req())).ok).toBe(true);
    const again = await door.importMonth(PREPARER, req({ clientId: "copperleaf_again" }));
    expect(again).toMatchObject({ ok: false, code: "CONFLICT", message: "This package was already brought in (earlier). Nothing was changed." });
    expect(await store.client(FIRM_A, "copperleaf_again")).toBeNull();
    expect((await store.decisions()).at(-1)).toMatchObject({ operation: "import_month", outcome: "DENY", code: "CONFLICT" });
  });

  it("one file already brought in refuses an otherwise new package, and names the file", async () => {
    const { door, req } = await setUp();
    expect((await door.importMonth(PREPARER, req())).ok).toBe(true);
    const files = COPPERLEAF.map((f) => (f.name === "pending-ask-owner.csv" ? { ...f, text: `${f.text}\n` } : f));
    const r = await door.importMonth(PREPARER, req({ clientId: "copperleaf_two", files }));
    expect(r).toMatchObject({ ok: false, code: "CONFLICT" });
    expect(!r.ok && r.message).toMatch(/^[a-z-]+(-\d{4}-\d{2}-\d{2})?\.csv was already brought in, in an earlier package\. Nothing was changed\.$/);
  });
});

describe("risk (b): one firm's file lands in another firm's client", () => {
  it("the firm is the caller's: a firm named in the request is ignored, and firm B cannot see firm A's Copperleaf", async () => {
    const { store, door, req } = await setUp();
    const r = await door.importMonth(PREPARER, { ...req(), firmId: FIRM_B } as ImportRequest);
    expect(r.ok).toBe(true);
    expect(await store.client(FIRM_B, CLIENT)).toBeNull();
    expect(await store.client(FIRM_A, CLIENT)).not.toBeNull();
    const peek = await door.read(REVIEWER_B, { clientId: CLIENT, month: MONTH, what: "trial_balance" });
    expect(peek.ok).toBe(false);
  });

  it("firm B brings the same package in as its own client, and firm A's is untouched", async () => {
    const { store, door, req } = await setUp();
    expect((await door.importMonth(PREPARER, req())).ok).toBe(true);
    const before = await store.client(FIRM_A, CLIENT);
    expect((await door.importMonth(PREPARER_B, req({ reviewerUserId: REVIEWER_B.userId }))).ok).toBe(true);
    expect(await store.client(FIRM_A, CLIENT)).toEqual(before);
    expect((await store.client(FIRM_B, CLIENT))?.import?.by).toBe(PREPARER_B.userId);
  });
});

describe("risk (c): Copperleaf's chart treated as approved too early", () => {
  it("the books read as reported until the named reviewer confirms that exact package; only then can the month start", async () => {
    const { store, door, rules, c, req } = await setUp();
    expect((await door.importMonth(PREPARER, req())).ok).toBe(true);
    const ai: Caller = { userId: `ai-${CLIENT}`, firmId: FIRM_A, roles: ["preparer"], kind: "ai" };
    const read = async () => {
      const r = await door.read(ai, { clientId: CLIENT, month: MONTH, what: "trial_balance" });
      return r.ok ? r.value.meta.origin : r.code;
    };
    const started: string[] = [];
    const start = () => startMonthAs({ store, start: async (k, by) => (started.push(`${k.clientId}:${k.month}:${by}`), { started: true, workflowId: "w" }) as never }, REVIEWER, CLIENT, MONTH);
    expect(await read()).toBe("reported");
    expect(await start()).toEqual({ started: false, reason: "source_not_confirmed" });

    // The preparer who brought it in, and the AI, may not confirm it; another fingerprint or month is stale.
    expect(await door.confirmSource(PREPARER, { clientId: CLIENT, month: MONTH, fingerprint: `sha256:${c.packageSha256}` })).toMatchObject({ ok: false, code: "AUTHORIZATION_DENIED" });
    expect(await door.confirmSource(ai, { clientId: CLIENT, month: MONTH, fingerprint: `sha256:${c.packageSha256}` })).toMatchObject({ ok: false });
    expect(await door.confirmSource(REVIEWER, { clientId: CLIENT, month: MONTH, fingerprint: `sha256:${"0".repeat(64)}` })).toMatchObject({ ok: false, code: "STALE_STATE" });
    expect(await door.confirmSource(REVIEWER, { clientId: CLIENT, month: "2026-11", fingerprint: `sha256:${c.packageSha256}` })).toMatchObject({ ok: false, code: "STALE_STATE" });
    expect(await read()).toBe("reported");

    const documents = c.statements.map((s) => ({ ...s, origin: "reported" as const, pulledAt: NOW.toISOString() }));
    const before = await proveMonth({ door, store, rulebookVersion: rules.version, now: () => NOW }, ai, { clientId: CLIENT, month: MONTH, documents });
    expect(before.workpapers.every((w) => w.draft)).toBe(true);

    expect(await door.confirmSource(REVIEWER, { clientId: CLIENT, month: MONTH, fingerprint: `sha256:${c.packageSha256}` })).toMatchObject({ ok: true, outcome: "CONFIRMED" });
    expect(await read()).toBe("confirmed");
    expect(await start()).toMatchObject({ started: true });
    expect(started).toEqual([`${CLIENT}:${MONTH}:${REVIEWER.userId}`]);
  });
});

describe("risk (d): the made-up statement has our own mistakes", () => {
  it("once confirmed, the month proves to exactly the three planted breaks in the answer key, and nothing else", async () => {
    const { store, door, rules, c, req } = await setUp();
    expect((await door.importMonth(PREPARER, req())).ok).toBe(true);
    expect((await door.confirmSource(REVIEWER, { clientId: CLIENT, month: MONTH, fingerprint: `sha256:${c.packageSha256}` })).ok).toBe(true);
    const ai: Caller = { userId: `ai-${CLIENT}`, firmId: FIRM_A, roles: ["preparer"], kind: "ai" };
    const documents = c.statements.map((s) => ({ ...s, origin: "confirmed" as const, pulledAt: NOW.toISOString() }));
    const r = await proveMonth({ door, store, rulebookVersion: rules.version, now: () => NOW }, ai, { clientId: CLIENT, month: MONTH, documents });
    expect(r.workpapers.some((w) => w.draft)).toBe(false);
    expect(r.workpapers.filter((w) => w.status === "break").map((w) => [w.recon, w.difference])).toEqual([
      ["R01", "45.00"],
      ["R03", "212.77"],
      ["R04", "311.27"],
    ]);
  });
});
