// Step 45: an address that is already saved gets nothing while webhooks are off (WEBHOOKS), and neither does a delivery that
// was already in the queue. The whole way runs: the queue's message, a real Postgres with a month that changed, and the
// firm's saved addresses, one of an AI app (steps 23 and 39) and two of the firm's own (steps 29 and 45). The same world
// with the setting on posts to all three, so the silence is the switch's doing. Made-up data only.
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { setUpDatabase } from "../../src/db/dev-setup";
import { WORKER_ROLE_SQL } from "../../src/db/records-connection";
import { postgresStore } from "../../src/dsor/records/postgres-store";
import type { Hook } from "../../src/mcp/webhooks";
import { consumeMonthEvents } from "../../src/month/events";
import type { ReadyHook } from "../../src/platform/webhook";
import { postgresCaseFile } from "../../src/ssor/postgres-case-file";
import { CLIENT_1, FIRM_A, firmSeed, MONTH, REVIEWER } from "../kit";
import { freshLedger } from "./harness.mjs";

type Db = Awaited<ReturnType<typeof freshLedger>>;
const open: Db[] = [];
afterEach(async () => {
  vi.unstubAllGlobals();
  await Promise.all(open.splice(0).map((d) => d.close()));
});
const secret = () => `whsec_${btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32))))}`;
const APP = "https://app.example.com/in", OWN = "https://own.example.com/in", ACCOUNTANT = "https://accountant.example.com/in";
const LOGIN = `t_hk_${process.pid}`;
const read = (p: string) => readFileSync(decodeURIComponent(new URL(`../../${p}`, import.meta.url).pathname), "utf8");

/** A firm whose month was approved, waits for its signature and was signed, with three addresses saved before that. */
async function world() {
  const db = await freshLedger();
  open.push(db);
  // Every part a deploy adds: who may connect an AI app (step 39) is read before each post to one.
  await setUpDatabase((t: string, p?: unknown[]) => db.ownerPool.query(t, p).then((r: { rows: Array<Record<string, unknown>> }) => r.rows), read, {}, { worker: `t_hw_${process.pid}`, auth: `t_ha_${process.pid}` });
  await postgresStore(db.records).seed(firmSeed(FIRM_A));
  await db.records.owner(`DROP ROLE IF EXISTS ${LOGIN}`);
  for (const statement of WORKER_ROLE_SQL) await db.records.owner(statement.replaceAll("ledger_worker", LOGIN).replace("$PASSWORD", "'test-only-not-a-real-password'"));
  const key = { firmId: FIRM_A, clientId: CLIENT_1, month: MONTH };
  const caseFile = postgresCaseFile(db.records);
  await caseFile.openMatter(key, "2026-12-05T08:00:00.000Z");
  let was: "starting" | "started" | "waiting_approval" | "waiting_signature" = "starting";
  for (const [i, to] of (["started", "waiting_approval", "waiting_signature", "finished"] as const).entries()) {
    await caseFile.setState(key, to, `2026-12-05T08:0${i + 1}:00.000Z`, was);
    if (to !== "finished") was = to;
  }

  const app = new Map<string, Hook>([["sub_1", { id: "sub_1", userId: REVIEWER.userId, url: APP, name: "close.ready_to_approve", args: {}, secret: secret(), refreshBefore: Date.now() + 3_600_000, after: null, verified: true } as Hook]]);
  const kept = { by: "u-owner", madeAt: "2026-12-01T00:00:00.000Z", after: null };
  const own = new Map<string, ReadyHook>([
    ["own_1", { id: "own_1", url: OWN, secret: secret(), ...kept }],
    ["acc_1", { id: "acc_1", url: ACCOUNTANT, secret: secret(), ...kept, tells: { event: "month.ready_to_sign", clientIds: [CLIENT_1] } }],
  ]);
  const co = {
    notify: async () => undefined,
    hookList: async () => [...app.values()].map((h) => structuredClone(h)),
    hookGet: async (_f: string, id: string) => structuredClone(app.get(id) ?? null),
    hookDrop: async (_f: string, id: string) => void app.delete(id),
    hookAdvance: async (_f: string, id: string, _from: unknown, to: Hook["after"]) => Boolean(app.set(id, { ...app.get(id)!, after: to })),
    readyList: async () => [...own.values()].map((h) => structuredClone(h)),
    readyAdvance: async (_f: string, id: string, _from: unknown, to: ReadyHook["after"], sent: string[]) => Boolean(own.set(id, { ...own.get(id)!, after: to, sent })),
    hookClaim: async () => true,
    hookRelease: async () => undefined,
  };
  const posted: string[] = [];
  vi.stubGlobal("fetch", async (url: string) => (posted.push(String(url)), new Response(null, { status: 200 })));
  /** The queue hands over one message that was already waiting in it, under the setting the Worker has now. */
  const deliver = async (WEBHOOKS?: string) => {
    const done: string[] = [];
    const env = { WEBHOOKS, RECORDS_DB: { connectionString: db.connectionStringFor(LOGIN) }, COORDINATOR: { idFromName: (n: string) => n, get: () => co } };
    await consumeMonthEvents({ messages: [{ id: "m", body: { kind: "outbox-waiting", firmId: FIRM_A }, ack: () => done.push("ack"), retry: () => done.push("retry") }] } as unknown as MessageBatch<unknown>, env as unknown as Env);
    return done;
  };
  return { deliver, posted, app, own };
}

describe("addresses saved before webhooks were switched off", () => {
  it.each(["off", undefined])("set to %j: a delivery already in the queue posts to none of them, is not tried again, and they stay as they were", async (setting) => {
    const w = await world();
    const before = [structuredClone([...w.app.values()]), structuredClone([...w.own.values()])];
    expect(await w.deliver(setting)).toEqual(["ack"]);
    expect(await w.deliver(setting)).toEqual(["ack"]);
    expect(w.posted).toEqual([]);
    expect([[...w.app.values()], [...w.own.values()]]).toEqual(before);
  });
  it("set to on, the same queued delivery posts to all three", async () => {
    const w = await world();
    expect(await w.deliver("on")).toEqual(["ack"]);
    expect([...new Set(w.posted)].sort()).toEqual([ACCOUNTANT, APP, OWN]);
  });
});

// Assumed by Claude: a firm's coordinator is stood in for by a list in memory here. Its own storage is tested in
// test/long-work/webhook-delivery.test.ts and test/cross-tenant/ready-to-sign.test.ts.
