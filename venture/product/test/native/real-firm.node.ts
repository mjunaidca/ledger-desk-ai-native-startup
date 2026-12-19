// Step 20, stage 8b: a real firm's month is set up from its own records, not from a test's made-up world.
// Written before src/month/real-firm.ts. Read as the app's role, inside the firm's wall, as the Worker reads.
import { afterEach, describe, expect, it } from "vitest";
import type { FirmSeed } from "../../src/dsor/store";
import { postgresStore } from "../../src/dsor/records/postgres-store";
import { realFirmWorld } from "../../src/month/real-firm";
import { freshLedger } from "./harness.mjs";

type Db = Awaited<ReturnType<typeof freshLedger>>;
const open: Db[] = [];
afterEach(async () => {
  for (const d of open.splice(0)) await d.close();
});

const SETTINGS = { linkSecret: "test-only-link-secret-0123456789abcdef", budgetUsd: "1.00", nowMs: Date.parse("2026-12-14T05:00:00Z") };
const client = (clientId: string) => ({ clientId, adapter: "native-postgres" as const, knownVendors: ["Made-up Supply Co"], closeDay: 3 });
const FIRM_A: FirmSeed = {
  firmId: "firm-a",
  exceptionLimit: "750.00",
  members: [
    { userId: "u-olu", roles: ["owner"], kind: "human" },
    { userId: "u-cy", roles: ["reviewer"], kind: "human" },
    { userId: "u-ana", roles: ["reviewer"], kind: "human" },
    { userId: "u-pat", roles: ["preparer"], kind: "human" },
    { userId: "ai-c1", roles: ["preparer"], kind: "ai" },
    { userId: "ai-c2", roles: ["preparer"], kind: "ai" },
  ],
  clients: [client("c1"), client("c2"), client("c3"), client("c4")],
  assignments: [
    { userId: "u-ana", clientId: "c1" },
    { userId: "u-cy", clientId: "c1" },
    { userId: "ai-c1", clientId: "c1" },
    { userId: "u-pat", clientId: "c1" },
    // c2: an AI but no reviewer.
    { userId: "ai-c2", clientId: "c2" },
    { userId: "u-pat", clientId: "c2" },
    // c3: a reviewer but no AI.
    { userId: "u-ana", clientId: "c3" },
    // c4: two AIs, so which one prepares is not guessed.
    { userId: "ai-c1", clientId: "c4" },
    { userId: "ai-c2", clientId: "c4" },
    { userId: "u-ana", clientId: "c4" },
  ],
};
const FIRM_B: FirmSeed = {
  firmId: "firm-b",
  exceptionLimit: "1000.00",
  members: [{ userId: "u-bo", roles: ["reviewer"], kind: "human" }, { userId: "ai-b", roles: ["preparer"], kind: "ai" }],
  clients: [client("b1")],
  assignments: [{ userId: "u-bo", clientId: "b1" }, { userId: "ai-b", clientId: "b1" }],
};

async function db() {
  const d = await freshLedger();
  open.push(d);
  const store = postgresStore(d.records);
  await store.seed(FIRM_A);
  await store.seed(FIRM_B);
  return d;
}
const key = (firmId: string, clientId: string) => ({ firmId, clientId, month: "2026-11" });

describe("a real firm's month, from its own records", () => {
  it("names the client's one AI preparer and its first-listed assigned reviewer", async () => {
    const d = await db();
    const r = await realFirmWorld(d.records, key("firm-a", "c1"), SETTINGS);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const w = r.world;
    expect(w.ai).toEqual({ userId: "ai-c1", firmId: "firm-a", roles: ["preparer"], kind: "ai" });
    // u-cy is listed before u-ana in the firm, and both are assigned.
    expect(w.reviewer).toEqual({ userId: "u-cy", firmId: "firm-a", roles: ["reviewer"], kind: "human" });
    expect(w.linkSecret).toBe(SETTINGS.linkSecret);
    expect(w.budgetUsd).toBe("1.00");
    expect(w.nowMs).toBe(SETTINGS.nowMs);
    expect(w.firm.firmId).toBe("firm-a");
    expect(w.firm.exceptionLimit).toBe("750.00");
    expect(w.firm.members.map((m) => m.userId)).toEqual(["u-olu", "u-cy", "u-ana", "u-pat", "ai-c1", "ai-c2"]);
    expect(w.firm.clients.find((c) => c.clientId === "c1")).toMatchObject({ adapter: "native-postgres", knownVendors: ["Made-up Supply Co"], closeDay: 3 });
    expect(w.firm.assignments).toContainEqual({ userId: "ai-c1", clientId: "c1" });
    // Nothing made up: no seeded books, documents, prepared entries or recorded answers.
    expect(w.books).toEqual([]);
    expect(w.documents).toEqual({});
    expect(w.prepared).toEqual({});
    expect(w.script).toEqual({});
  });

  it("a dev client's made-up statements, set by the database's owner, are its month's documents; other clients get none", async () => {
    const d = await freshLedger();
    open.push(d);
    const statement = { id: "doc-R01", recon: "R01", account: "10100", asOf: "2026-11-30", pulledAt: "2026-12-02T10:00:00.000Z", balance: "18550.40", fingerprint: "sha256:made-up-R01", origin: "observed" };
    await postgresStore(d.records).seed({ ...FIRM_A, clients: [{ ...client("c1"), madeUpStatements: [statement] } as FirmSeed["clients"][number], client("c2"), client("c3"), client("c4")] });
    const r1 = await realFirmWorld(d.records, key("firm-a", "c1"), SETTINGS);
    expect(r1.ok && r1.world.documents).toEqual({ c1: [statement] });
    // The statements stay out of the client's settings the month sees.
    expect(r1.ok && "madeUpStatements" in (r1.world.firm.clients.find((c) => c.clientId === "c1") ?? {})).toBe(false);
  });

  it("refuses a firm that is not in the records", async () => {
    const d = await db();
    expect(await realFirmWorld(d.records, key("firm-x", "c1"), SETTINGS)).toEqual({ ok: false, reason: "no_firm" });
  });
  it("refuses a client the firm does not have", async () => {
    const d = await db();
    expect(await realFirmWorld(d.records, key("firm-a", "c9"), SETTINGS)).toEqual({ ok: false, reason: "no_client" });
  });
  it("cannot reach another firm's client: the wall hides it", async () => {
    const d = await db();
    expect(await realFirmWorld(d.records, key("firm-a", "b1"), SETTINGS)).toEqual({ ok: false, reason: "no_client" });
  });
  it("refuses a client with no reviewer assigned", async () => {
    const d = await db();
    expect(await realFirmWorld(d.records, key("firm-a", "c2"), SETTINGS)).toEqual({ ok: false, reason: "no_reviewer" });
  });
  it("refuses a client with no AI preparer assigned", async () => {
    const d = await db();
    expect(await realFirmWorld(d.records, key("firm-a", "c3"), SETTINGS)).toEqual({ ok: false, reason: "no_ai_preparer" });
  });
  it("refuses a client with two AI preparers, rather than pick one", async () => {
    const d = await db();
    expect(await realFirmWorld(d.records, key("firm-a", "c4"), SETTINGS)).toEqual({ ok: false, reason: "no_ai_preparer" });
  });
  it("firm B's month sees only firm B", async () => {
    const d = await db();
    const r = await realFirmWorld(d.records, key("firm-b", "b1"), SETTINGS);
    expect(r.ok && r.world.firm.members.map((m) => m.userId)).toEqual(["u-bo", "ai-b"]);
    expect(r.ok && r.world.firm.clients.map((c) => c.clientId)).toEqual(["b1"]);
  });
  it("a web event can never be proved with the real firm's set-up: its secret is nobody's", async () => {
    const d = await db();
    const a = await realFirmWorld(d.records, key("firm-a", "c1"), SETTINGS);
    const b = await realFirmWorld(d.records, key("firm-a", "c1"), SETTINGS);
    expect(a.ok && b.ok && a.world.webhookSecret.length >= 32 && a.world.webhookSecret !== b.world.webhookSecret).toBe(true);
  });
});
